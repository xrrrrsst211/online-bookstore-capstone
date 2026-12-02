import {describe, expect, it} from 'vitest';
import {handleOrder} from '../../src/routes/orders';
const valid = {customerId:1, bookId:1, qty:1, requestKey:'test-key'};
const forbiddenDb = {prepare(){throw new Error('Database must not be accessed');}} as unknown as D1Database;
const request = (body: unknown) => new Request('http://localhost/api/orders',{method:'POST',body:JSON.stringify(body)});
describe('purchase validation and error envelopes', () => {
  const invalid: unknown[] = [null, [], 'text', {}, ...['customerId','bookId','qty'].flatMap(field => [0,-1,1.5,'1',null,Number.MAX_SAFE_INTEGER+1].map(value => ({...valid,[field]:value}))), ...['', ' ', ' leading', 'trailing ', 'a'.repeat(201), 'a\0b'].map(requestKey=>({...valid,requestKey}))];
  it.each(invalid.map((value,index)=>({value,index})))('rejects invalid input $index before database access',async ({value})=>{
    const response=await handleOrder(request(value),{DB:forbiddenDb,WRITES_ENABLED:'true'});
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({error:{code:'INVALID_INPUT',message:expect.any(String)}});
  });
  it('rejects malformed JSON',async()=>{
    const response=await handleOrder(new Request('http://localhost/api/orders',{method:'POST',body:'{'}),{DB:forbiddenDb,WRITES_ENABLED:'true'});
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({error:{code:'INVALID_INPUT'}});
  });
  it.each([undefined,'false','TRUE',' true ',''])('guards writes for %s before database access',async flag=>{
    const response=await handleOrder(request(valid),{DB:forbiddenDb,WRITES_ENABLED:flag});
    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({error:{code:'WRITES_DISABLED'}});
  });
  it.each(['a','a'.repeat(200)])('accepts request-key boundaries and sanitizes database failures',async requestKey=>{
    const response=await handleOrder(request({...valid,requestKey}),{DB:forbiddenDb,WRITES_ENABLED:'true'});
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({error:{code:'INTERNAL_ERROR',message:'Purchase could not be completed.'}});
  });
});
