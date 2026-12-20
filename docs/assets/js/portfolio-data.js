'use strict';
// Stable synthetic cohort. All monetary values are integer euro cents.
const portfolioData = {
  tables: {
    customers:['customer_id','market','segment'],
    products:['product_id','category','cost_cents'],
    orders:['order_id','customer_id','ordered_on','channel','status'],
    order_lines:['line_id','order_id','product_id','units','sales_cents'],
    refunds:['refund_id','line_id','reason','amount_cents'],
    shipments:['order_id','carrier','promised_days','actual_days','freight_cents']
  },
  generate(emit) {
    let seed = 1349;
    const pick = n => Math.floor(((seed = Math.imul(seed,1664525)+1013904223 >>> 0) / 4294967296)*n);
    const dates = Array.from({length:365},(_,day)=>new Date(Date.UTC(2025,0,1+day)).toISOString().slice(0,10));
    for(let i=1;i<=20000;i++) emit('customers',[i,['EE','LV','LT'][pick(3)],pick(5)?'consumer':'trade']);
    const costs = [0];
    for(let i=1;i<=480;i++){
      costs.push(450+pick(6500));
      emit('products',[i,['Home','Outdoor','Audio','Office'][i%4],costs[i]]);
    }
    let line=0, refund=0;
    for(let id=1;id<=60000;id++){
      const date=dates[pick(365)], peak=date>='2025-10-01', customer=1+pick(20000);
      const channel=pick(100)<(peak?55:25)?'Partner':pick(2)?'Web':'App';
      const cancelled=pick(100)<6;
      emit('orders',[id,customer,date,channel,cancelled?'cancelled':'shipped']);
      const carrier=pick(100)<(peak?55:30)?'Pine':'Wave';
      const late=pick(100)<(carrier==='Pine'&&peak?32:7);
      if(!cancelled)emit('shipments',[id,carrier,3,late?4+pick(5):1+pick(3),carrier==='Pine'?390:610]);
      for(let j=1+pick(5);j>0;j--){
        const sku=1+pick(480), units=1+pick(3);
        const price=Math.round(costs[sku]*(channel==='Partner'&&peak?1.12:1.55));
        emit('order_lines',[++line,id,sku,units,price*units]);
        if(!cancelled && pick(100)<(late?28:5)){
          const amount=pick(2)?price:price*units;
          const part=pick(7)===0?Math.floor(amount/2):amount;
          emit('refunds',[++refund,line,late?'delivery':'quality',part]);
          if(part<amount)emit('refunds',[++refund,line,'adjustment',amount-part]);
        }
      }
    }
  }
};
if(typeof module!=='undefined')module.exports=portfolioData;
