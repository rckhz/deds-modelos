const prices = {
  Apple: {"iPhone 11":[329,179,189,249,299,159],"iPhone 12":[479,219,239,299,359,179],"iPhone 13":[599,249,269,359,399,199],"iPhone 14":[739,299,309,419,459,219]},
  Samsung: {"Galaxy A15":[259,139,119,159,189,99],"Galaxy A35":[399,169,149,199,229,119],"Galaxy S23":[799,229,209,369,379,169]},
  Motorola: {"Moto G54":[269,149,119,169,199,109],"Moto G84":[399,169,139,189,219,119]},
  Xiaomi: {"Redmi Note 12":[309,159,129,179,209,109],"Redmi Note 13":[369,179,149,209,239,129]}
};
const defects = ["Tela quebrada","Bateria","Conector de carga","Câmera","Não liga","Caiu na água"];
const times = ["2 a 4 horas","1 a 2 horas","2 a 4 horas","2 a 3 horas","1 a 3 dias úteis","2 a 4 dias úteis"];
const titles = ["Qual é a marca do seu celular?","Qual é o modelo?","Qual é o defeito?","Seu orçamento estimado"];
const money = value => value.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const whatsapp = message => "https://wa.me/5513996694454?text=" + encodeURIComponent("Gostei do site modelo assistência de celular e quero um site assim para o meu negócio!");
const wizard = document.querySelector("#wizard");
document.querySelector("#contato").href = whatsapp("Olá, Ponto de Solda! Preciso de assistência para meu celular.");
const selected = [];
let pickup = false;
function estimate(){
  const [brand,model,defect] = selected;
  const index = defects.indexOf(defect);
  const low = prices[brand][model][index] + 0.90;
  const high = low + (index >= 4 ? 140 : 60);
  const fee = pickup ? 19.90 : 0;
  const range = money(low) + " a " + money(high);
  const total = money(low+fee) + " a " + money(high+fee);
  const delivery = pickup ? "Coleta em Curitiba · R$ 19,90" : "Entrega na oficina";
  wizard.querySelector("#summary").innerHTML = "<strong>"+range+"</strong><br>Prazo estimado: "+times[index]+" · Garantia: 90 dias<br>"+delivery+"<br>Total estimado: "+total;
  wizard.querySelector("#send").href = whatsapp("Olá! Gostaria de um orçamento para "+brand+" "+model+". Defeito: "+defect+". Reparo estimado: "+range+". "+delivery+". Total estimado: "+total+".");
}
function render(focus = false){
  const step = selected.length;
  wizard.innerHTML = '<small>ETAPA '+(step+1)+' DE 4</small><h3 tabindex="-1">'+titles[step]+'</h3>';
  if(step) wizard.insertAdjacentHTML("beforeend","<p>"+selected.join(" › ")+"</p>");
  if(step < 3){
    const options = step === 0 ? Object.keys(prices) : step === 1 ? Object.keys(prices[selected[0]]) : defects;
    const choices = document.createElement("div");
    choices.className = "choices";
    for(const option of options){
      const button = document.createElement("button");
      button.textContent = option;
      button.onclick = () => {selected.push(option);render(true)};
      choices.append(button);
    }
    wizard.append(choices);
  }else{
    wizard.insertAdjacentHTML("beforeend",'<label><input type="checkbox"> Buscamos o aparelho (+ R$ 19,90)</label><p id="summary" aria-live="polite"></p><p>O valor final é confirmado na avaliação.</p><a class="action" id="send" target="_blank" rel="noopener">Pedir orçamento pelo WhatsApp ↗</a>');
    const input = wizard.querySelector("input");
    input.checked = pickup;
    input.onchange = () => {pickup = input.checked;estimate()};
    estimate();
  }
  if(step){
    wizard.insertAdjacentHTML("beforeend",'<div><button class="back">← Voltar</button></div>');
    wizard.querySelector(".back").onclick = () => {selected.pop();render(true)};
  }
  if(focus) wizard.querySelector("h3").focus();
}
render();
