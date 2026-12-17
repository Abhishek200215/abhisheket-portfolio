'use strict';

// Project examples are intentionally self-contained and send no requests.
for (const trigger of document.querySelectorAll('[data-preview]')) {
  const modal = document.getElementById(trigger.dataset.preview);
  const close = modal.querySelector('.demo-close');
  trigger.addEventListener('click', () => {
    modal.showModal();
    modal.scrollTop = 0;
    document.body.classList.add('locked');
    close.focus({preventScroll:true});
  });
  close.addEventListener('click', () => modal.close());
  modal.addEventListener('close', () => {
    document.body.classList.remove('locked');
    trigger.focus({preventScroll:true});
  });
  modal.addEventListener('click', event => {
    if (event.target !== modal) return;
    const {left,top,right,bottom} = modal.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) modal.close();
  });
}

const rupees = new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0});
for (const stage of document.querySelectorAll('[data-sample]')) {
  const basket = stage.querySelector('.basket');
  const ticket = stage.querySelector('.ticket');
  const lines = Array.from(basket.querySelectorAll('.line-item'));
  const submit = stage.querySelector('.review');
  const back = ticket.querySelector('.edit-sample');
  const next = ticket.querySelector('.advance');
  const status = ticket.querySelector('.ticket-state');
  const meals = ['Order received', 'Preparing', 'Ready for table 7'];
  let step = 0;

  function quantity(line) {
    const checkbox = line.querySelector('input');
    return checkbox ? Number(checkbox.checked) : Number(line.querySelector('output').value);
  }
  function update() {
    let total = 0;
    for (const line of lines) {
      const qty = quantity(line);
      total += qty * Number(line.dataset.price);
      for (const button of line.querySelectorAll('[data-unit]')) {
        button.disabled = button.dataset.unit === '1' ? qty >= 99 : qty === 0;
      }
    }
    submit.disabled = total === 0;
    basket.querySelector('.money-total output').value = rupees.format(total);
    return total;
  }
  function reflectKitchen() {
    status.textContent = meals[step];
    back.hidden = step > 0;
    next.hidden = step === 2;
    next.textContent = step === 0 ? 'Start cooking' : 'Mark ready';
  }
  function returnToBasket(reset) {
    if (reset) {
      for (const line of lines) {
        const check = line.querySelector('input');
        if (check) check.checked = false;
        else line.querySelector('output').value = '0';
      }
    }
    basket.hidden = false;
    ticket.hidden = true;
    update();
    basket.querySelector('button:enabled,input').focus({preventScroll:true});
  }
  for (const line of lines) {
    for (const button of line.querySelectorAll('[data-unit]')) {
      button.addEventListener('click',()=>{
        line.querySelector('output').value = String(Math.max(0, Math.min(99,quantity(line)+Number(button.dataset.unit))));
        update();
        if (button.disabled) line.querySelector('[data-unit]:enabled')?.focus({preventScroll:true});
      });
    }
  }
  basket.addEventListener('change',update);
  submit.addEventListener('click',()=>{
    const total = update();
    if (total === 0) return;
    const list = ticket.querySelector('ul');
    list.replaceChildren();
    for (const line of lines) {
      const qty = quantity(line);
      if (!qty) continue;
      const li = document.createElement('li');
      const amount = document.createElement('b');
      amount.textContent = rupees.format(qty*Number(line.dataset.price));
      const prefix = stage.dataset.sample === 'wedding-planner' ? '' : (qty+' × ');
      li.append(prefix+line.querySelector('strong').textContent,amount);
      list.append(li);
    }
    ticket.querySelector('output').value = rupees.format(total);
    basket.hidden = true;
    ticket.hidden = false;
    step = 0;
    if (next) reflectKitchen();
    else status.textContent = stage.dataset.sample === 'quickbill' ? 'Bill calculated locally' : 'Estimated cost';
    ticket.querySelector('h3').focus({preventScroll:true});
  });
  next?.addEventListener('click',()=>{
    step=Math.min(2,step+1);
    reflectKitchen();
    if (step === 2) ticket.querySelector('.restart').focus({preventScroll:true});
  });
  back.addEventListener('click',()=>returnToBasket(false));
  ticket.querySelector('.restart').addEventListener('click',()=>returnToBasket(true));
  update();
}

for (const panel of document.querySelectorAll('.rooms')) {
  const states = [['Occupied','Check out'],['Needs cleaning','Mark clean'],['Available','Check in']];
  const rows = Array.from(panel.querySelectorAll('[data-room]'));
  function render() {
    let available = 0;
    for (const row of rows) {
      const [state,action] = states[Number(row.dataset.state)];
      if (row.dataset.state === '2') available++;
      row.querySelector('small').textContent = state;
      const button=row.querySelector('button');
      button.textContent=action;
      button.setAttribute('aria-label', action+' for room '+row.dataset.room);
    }
    panel.querySelector('.room-summary').textContent = available+' of '+rows.length+' rooms available';
  }
  for (const row of rows) {
    const label = document.createElement('span');
    const button = document.createElement('button');
    label.append('Room '+row.dataset.room,document.createElement('small'));
    row.append(label,button);
    row.dataset.state=row.dataset.start;
    button.addEventListener('click',()=>{
      row.dataset.state=String((Number(row.dataset.state)+1)%3);
      render();
    });
  }
  panel.querySelector('.restart').addEventListener('click',()=>{
    rows.forEach(row=>row.dataset.state=row.dataset.start);
    render();
  });
  render();
}
