import {useEffect,useRef,useState} from 'react';
import {getOrderStatus} from '../api';
export function OrderEventStatus({orderId,requestKey}:{orderId:number;requestKey:string}) {
  const [status,setStatus]=useState('Not checked');
  const [busy,setBusy]=useState(false);
  const sequence=useRef(0);
  useEffect(()=>{++sequence.current;setStatus('Not checked');setBusy(false);return()=>{++sequence.current;};},[orderId,requestKey]);
  async function refresh(){
    const n=++sequence.current;setBusy(true);setStatus('Loading order status...');
    try {const result=await getOrderStatus(orderId,requestKey);
      if(result.status!=='pending'&&result.status!=='processed') throw new Error('Invalid status');
      if(n===sequence.current) setStatus(result.status==='processed'?'Processed':'Pending');
    } catch {if(n===sequence.current) setStatus('Order status unavailable. Retry.');}
    finally {if(n===sequence.current) setBusy(false);}
  }
  return <div aria-label="Order processing"><p role="status">{status}</p><button type="button" disabled={busy} onClick={()=>void refresh()}>Refresh order status</button></div>;
}
