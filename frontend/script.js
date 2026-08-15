const API_URL = "http://127.0.0.1:8000";

/* =========================
   DEMO DATA
   ========================= */
const defaultOrders = [
    {orderNumber:"ORD101",customerName:"Rahul",productName:"Running Shoes",productCost:1000,sellingPrice:2000,shippingCost:100,rtoCost:0,otherCost:0,status:"DELIVERED"},
    {orderNumber:"ORD102",customerName:"Aman",productName:"T-Shirt",productCost:300,sellingPrice:800,shippingCost:80,rtoCost:120,otherCost:30,status:"RTO"},
    {orderNumber:"ORD103",customerName:"Priya",productName:"Smart Watch",productCost:1500,sellingPrice:2500,shippingCost:100,rtoCost:0,otherCost:50,status:"SHIPPED"},
    {orderNumber:"ORD104",customerName:"Neha",productName:"Backpack",productCost:700,sellingPrice:1400,shippingCost:90,rtoCost:0,otherCost:20,status:"DELIVERED"},
    {orderNumber:"ORD105",customerName:"Arjun",productName:"Bluetooth Speaker",productCost:900,sellingPrice:1700,shippingCost:100,rtoCost:0,otherCost:30,status:"RETURNED"},
    {orderNumber:"ORD106",customerName:"Sara",productName:"Desk Lamp",productCost:450,sellingPrice:900,shippingCost:70,rtoCost:0,otherCost:10,status:"PICKED_UP"},
    {orderNumber:"ORD107",customerName:"Kabir",productName:"Laptop Stand",productCost:600,sellingPrice:1200,shippingCost:80,rtoCost:0,otherCost:15,status:"ORDERED"}
];

const statuses = ["ORDERED","PICKED_UP","SHIPPED","DELIVERED","RETURNED","RTO","CANCELLED"];

function initializeOrders(){
    if(!localStorage.getItem("orders")){
        localStorage.setItem("orders",JSON.stringify(defaultOrders));
    }
}
function getOrders(){
    try{return JSON.parse(localStorage.getItem("orders")) || []}
    catch{return []}
}
function saveOrders(orders){localStorage.setItem("orders",JSON.stringify(orders))}

function calculateProfit(order){
    const selling=Number(order.sellingPrice||0);
    const product=Number(order.productCost||0);
    const shipping=Number(order.shippingCost||0);
    const rto=Number(order.rtoCost||0);
    const other=Number(order.otherCost||0);

    if(order.status==="DELIVERED") return selling-product-shipping-other;
    if(order.status==="RTO" || order.status==="RETURNED") return -(shipping+rto+other);
    if(order.status==="CANCELLED") return -other;
    return 0;
}
function money(value){return "₹"+Number(value||0).toLocaleString("en-IN")}
function statusLabel(status){return status.replaceAll("_"," ")}
function statusClass(status){return "status status-"+status.toLowerCase()}

/* =========================
   DASHBOARD
   ========================= */
function dashboardStats(orders){
    const total=orders.length;
    const delivered=orders.filter(o=>o.status==="DELIVERED").length;
    const returned=orders.filter(o=>o.status==="RETURNED").length;
    const rto=orders.filter(o=>o.status==="RTO").length;
    const cancelled=orders.filter(o=>o.status==="CANCELLED").length;
    const shipped=orders.filter(o=>o.status==="SHIPPED").length;
    const revenue=orders.filter(o=>o.status==="DELIVERED").reduce((s,o)=>s+Number(o.sellingPrice||0),0);
    const profit=orders.reduce((s,o)=>s+calculateProfit(o),0);
    return {total,delivered,returned,rto,cancelled,shipped,revenue,profit};
}

function setText(id,value){
    const el=document.getElementById(id);
    if(el) el.textContent=value;
}

function loadDashboard(){
    const orders=getOrders();
    const s=dashboardStats(orders);

    setText("totalOrders",s.total);
    setText("revenue",money(s.revenue));
    setText("netProfit",money(s.profit));
    setText("delivered",s.delivered);
    setText("healthDelivered",s.delivered);
    setText("healthShipped",s.shipped);
    setText("healthReturned",s.returned);
    setText("healthRto",s.rto);
    setText("healthCancelled",s.cancelled);

    const chart=document.getElementById("barChart");
    if(chart){
        const values=[
            ["Delivered",s.delivered],
            ["Shipped",s.shipped],
            ["Returned",s.returned],
            ["RTO",s.rto]
        ];
        const max=Math.max(...values.map(v=>v[1]),1);
        chart.innerHTML=values.map(([label,value])=>`
            <div class="bar" style="height:${Math.max(12,(value/max)*92)}%">
                <span>${value}</span>
            </div>
        `).join("");
    }
    loadRecentOrders();
}

function loadRecentOrders(){
    const body=document.getElementById("recentOrdersBody");
    if(!body)return;

    const orders=getOrders().slice(-5).reverse();
    body.innerHTML=orders.map(order=>{
        const profit=calculateProfit(order);
        return `<tr>
            <td class="order-id">${order.orderNumber}</td>
            <td class="customer-cell">${escapeHtml(order.customerName)}</td>
            <td class="product-cell">${escapeHtml(order.productName)}</td>
            <td><span class="${statusClass(order.status)}">${statusLabel(order.status)}</span></td>
            <td>${money(order.sellingPrice)}</td>
            <td class="${profit>=0?"profit-positive":"profit-negative"}">${profit>=0?"+":""}${money(profit)}</td>
        </tr>`;
    }).join("");
}

/* =========================
   ORDERS PAGE
   ========================= */
function renderOrders(){
    const body=document.getElementById("ordersBody");
    if(!body)return;

    const search=(document.getElementById("orderSearch")?.value||"").toLowerCase().trim();
    const filter=document.getElementById("statusFilter")?.value||"ALL";
    const all=getOrders();
    const filtered=all.filter(o=>{
        const matchesSearch=[o.orderNumber,o.customerName,o.productName].some(v=>String(v).toLowerCase().includes(search));
        return matchesSearch && (filter==="ALL" || o.status===filter);
    });

    setText("visibleCount",`${filtered.length} record${filtered.length===1?"":"s"}`);
    setText("ordersCount",all.length);
    setText("ordersDelivered",all.filter(o=>o.status==="DELIVERED").length);
    setText("ordersRto",all.filter(o=>o.status==="RTO").length);
    setText("ordersProfit",money(all.reduce((s,o)=>s+calculateProfit(o),0)));

    const empty=document.getElementById("emptyState");
    if(empty) empty.classList.toggle("hidden",filtered.length!==0);

    body.innerHTML=filtered.map(order=>{
        const index=all.indexOf(order);
        const profit=calculateProfit(order);
        return `<tr>
            <td class="order-id">${order.orderNumber}</td>
            <td class="customer-cell">${escapeHtml(order.customerName)}</td>
            <td class="product-cell">${escapeHtml(order.productName)}</td>
            <td>${money(order.sellingPrice)}</td>
            <td><span class="${statusClass(order.status)}">${statusLabel(order.status)}</span></td>
            <td class="${profit>=0?"profit-positive":"profit-negative"}">${profit>=0?"+":""}${money(profit)}</td>
            <td>
                <select class="status-select" data-index="${index}">
                    ${statuses.map(status=>`<option value="${status}" ${status===order.status?"selected":""}>${statusLabel(status)}</option>`).join("")}
                </select>
            </td>
        </tr>`;
    }).join("");

    body.querySelectorAll(".status-select").forEach(select=>{
        select.addEventListener("change",()=>{
            updateOrderStatus(Number(select.dataset.index),select.value);
        });
    });
}

function updateOrderStatus(index,newStatus){
    const orders=getOrders();
    if(!orders[index])return;
    orders[index].status=newStatus;
    saveOrders(orders);
    renderOrders();
    loadDashboard();
}

/* =========================
   ADD ORDER
   ========================= */
function setupOrderForm(){
    const form=document.getElementById("orderForm");
    if(!form)return;

    const ids=["productCost","sellingPrice","shippingCost","rtoCost","otherCost"];
    ids.forEach(id=>document.getElementById(id)?.addEventListener("input",updatePreview));
    document.getElementById("orderStatus")?.addEventListener("change",updatePreview);

    form.addEventListener("submit",e=>{
        e.preventDefault();

        const order={
            orderNumber:document.getElementById("orderNumber").value.trim(),
            customerName:document.getElementById("customerName").value.trim(),
            productName:document.getElementById("productName").value.trim(),
            productCost:Number(document.getElementById("productCost").value||0),
            sellingPrice:Number(document.getElementById("sellingPrice").value||0),
            shippingCost:Number(document.getElementById("shippingCost").value||0),
            rtoCost:Number(document.getElementById("rtoCost").value||0),
            otherCost:Number(document.getElementById("otherCost").value||0),
            status:document.getElementById("orderStatus").value
        };

        const orders=getOrders();
        orders.push(order);
        saveOrders(orders);

        const msg=document.getElementById("formMessage");
        msg.textContent="Order created successfully. Redirecting…";
        msg.className="form-message success";

        form.reset();
        updatePreview();
        setTimeout(()=>window.location.href="orders.html",700);
    });

    updatePreview();
}

function updatePreview(){
    const selling=Number(document.getElementById("sellingPrice")?.value||0);
    const product=Number(document.getElementById("productCost")?.value||0);
    const shipping=Number(document.getElementById("shippingCost")?.value||0);
    const rto=Number(document.getElementById("rtoCost")?.value||0);
    const other=Number(document.getElementById("otherCost")?.value||0);
    const status=document.getElementById("orderStatus")?.value||"ORDERED";

    const order={sellingPrice:selling,productCost:product,shippingCost:shipping,rtoCost:rto,otherCost:other,status};
    setText("previewProfit",money(calculateProfit(order)));
    setText("previewSelling",money(selling));
    setText("previewCost",money(product));
    setText("previewExtra",money(shipping+rto+other));

    const profitEl=document.getElementById("previewProfit");
    if(profitEl)profitEl.style.color=calculateProfit(order)>=0?"#71e0bd":"#ff8f8f";
}

/* =========================
   SECURITY / HELPERS
   ========================= */
function escapeHtml(value){
    return String(value).replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[char]));
}

/* =========================
   STARTUP
   ========================= */
initializeOrders();
setupOrderForm();
renderOrders();
loadDashboard();

document.getElementById("orderSearch")?.addEventListener("input",renderOrders);
document.getElementById("statusFilter")?.addEventListener("change",renderOrders);

/*
BACKEND INTEGRATION LATER
-------------------------
Keep the UI/data structure above. When Person 2's FastAPI is ready,
replace the localStorage reads/writes with:
GET  /orders
POST /orders
PUT  /orders/{id}/status
GET  /dashboard

The frontend should keep using the same order fields:
orderNumber, customerName, productName, productCost,
sellingPrice, shippingCost, rtoCost, otherCost, status.
*/
