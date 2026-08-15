const API_URL = "http://127.0.0.1:8000";


/* ============================
   SAMPLE ORDERS
============================ */

const defaultOrders = [

    {
        orderNumber: "ORD101",
        customerName: "Rahul",
        productName: "Running Shoes",
        productCost: 1000,
        sellingPrice: 2000,
        shippingCost: 100,
        rtoCost: 0,
        otherCost: 0,
        status: "DELIVERED"
    },

    {
        orderNumber: "ORD102",
        customerName: "Aman",
        productName: "T-Shirt",
        productCost: 300,
        sellingPrice: 800,
        shippingCost: 80,
        rtoCost: 120,
        otherCost: 30,
        status: "RTO"
    },

    {
        orderNumber: "ORD103",
        customerName: "Priya",
        productName: "Smart Watch",
        productCost: 1500,
        sellingPrice: 2500,
        shippingCost: 100,
        rtoCost: 0,
        otherCost: 50,
        status: "SHIPPED"
    }

];


/* ============================
   LOCAL STORAGE
============================ */

function initializeOrders() {

    const existing =
        localStorage.getItem("orders");

    if (!existing) {

        localStorage.setItem(
            "orders",
            JSON.stringify(defaultOrders)
        );

    }

}


function getOrders() {

    const orders =
        localStorage.getItem("orders");

    return orders
        ? JSON.parse(orders)
        : [];

}


function saveOrders(orders) {

    localStorage.setItem(
        "orders",
        JSON.stringify(orders)
    );

}



/* ============================
   PROFIT CALCULATION
============================ */

function calculateProfit(order) {

    const selling =
        Number(order.sellingPrice);

    const productCost =
        Number(order.productCost);

    const shipping =
        Number(order.shippingCost || 0);

    const rto =
        Number(order.rtoCost || 0);

    const other =
        Number(order.otherCost || 0);


    if (order.status === "DELIVERED") {

        return (
            selling
            - productCost
            - shipping
            - other
        );

    }


    if (
        order.status === "RTO"
        ||
        order.status === "RETURNED"
    ) {

        return -(
            shipping
            + rto
            + other
        );

    }


    if (
        order.status === "CANCELLED"
    ) {

        return -other;

    }


    return 0;

}



/* ============================
   DASHBOARD API
============================ */

async function loadDashboard() {

    if (
        !document.getElementById(
            "totalOrders"
        )
    ) {
        return;
    }


    try {

        const response =
            await fetch(
                `${API_URL}/demo-dashboard`
            );


        const data =
            await response.json();


        document.getElementById(
            "totalOrders"
        ).innerText =
            data.total_orders;


        document.getElementById(
            "delivered"
        ).innerText =
            data.delivered;


        document.getElementById(
            "returned"
        ).innerText =
            data.returned;


        document.getElementById(
            "rto"
        ).innerText =
            data.rto;


        document.getElementById(
            "cancelled"
        ).innerText =
            data.cancelled;


        document.getElementById(
            "revenue"
        ).innerText =
            "₹" +
            Number(
                data.revenue
            ).toLocaleString();


        document.getElementById(
            "netProfit"
        ).innerText =
            "₹" +
            Number(
                data.net_profit
            ).toLocaleString();


    } catch (error) {

        console.error(
            "Dashboard API error:",
            error
        );

        loadLocalDashboard();

    }

}



/* ============================
   LOCAL DASHBOARD
============================ */

function loadLocalDashboard() {

    const orders =
        getOrders();


    const totalOrders =
        orders.length;


    const delivered =
        orders.filter(
            order =>
                order.status ===
                "DELIVERED"
        ).length;


    const returned =
        orders.filter(
            order =>
                order.status ===
                "RETURNED"
        ).length;


    const rto =
        orders.filter(
            order =>
                order.status ===
                "RTO"
        ).length;


    const cancelled =
        orders.filter(
            order =>
                order.status ===
                "CANCELLED"
        ).length;


    const revenue =
        orders
            .filter(
                order =>
                    order.status ===
                    "DELIVERED"
            )
            .reduce(
                (total, order) =>
                    total +
                    Number(
                        order.sellingPrice
                    ),
                0
            );


    const netProfit =
        orders.reduce(
            (total, order) =>
                total +
                calculateProfit(order),
            0
        );


    const totalOrdersElement =
        document.getElementById(
            "totalOrders"
        );


    if (!totalOrdersElement) {
        return;
    }


    totalOrdersElement.innerText =
        totalOrders;


    document.getElementById(
        "delivered"
    ).innerText =
        delivered;


    document.getElementById(
        "returned"
    ).innerText =
        returned;


    document.getElementById(
        "rto"
    ).innerText =
        rto;


    document.getElementById(
        "cancelled"
    ).innerText =
        cancelled;


    document.getElementById(
        "revenue"
    ).innerText =
        "₹" +
        revenue.toLocaleString();


    document.getElementById(
        "netProfit"
    ).innerText =
        "₹" +
        netProfit.toLocaleString();

}



/* ============================
   ADD ORDER
============================ */

function setupOrderForm() {

    const form =
        document.getElementById(
            "orderForm"
        );


    if (!form) {
        return;
    }


    form.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();


            const order = {

                orderNumber:
                    document.getElementById(
                        "orderNumber"
                    ).value,

                customerName:
                    document.getElementById(
                        "customerName"
                    ).value,

                productName:
                    document.getElementById(
                        "productName"
                    ).value,

                productCost:
                    Number(
                        document.getElementById(
                            "productCost"
                        ).value
                    ),

                sellingPrice:
                    Number(
                        document.getElementById(
                            "sellingPrice"
                        ).value
                    ),

                shippingCost:
                    Number(
                        document.getElementById(
                            "shippingCost"
                        ).value
                    ),

                rtoCost:
                    Number(
                        document.getElementById(
                            "rtoCost"
                        ).value
                    ),

                otherCost:
                    Number(
                        document.getElementById(
                            "otherCost"
                        ).value
                    ),

                status:
                    document.getElementById(
                        "orderStatus"
                    ).value

            };


            const orders =
                getOrders();


            orders.push(order);


            saveOrders(orders);


            document.getElementById(
                "formMessage"
            ).innerText =
                "Order created successfully ✅";


            form.reset();


            setTimeout(
                () => {

                    window.location.href =
                        "orders.html";

                },
                800
            );

        }
    );

}



/* ============================
   STATUS CLASS
============================ */

function getStatusClass(status) {

    return (
        "status-" +
        status.toLowerCase()
    );

}



/* ============================
   ORDERS TABLE
============================ */

function loadOrdersTable() {

    const tableBody =
        document.getElementById(
            "ordersBody"
        );


    if (!tableBody) {
        return;
    }


    const orders =
        getOrders();


    tableBody.innerHTML = "";


    orders.forEach(
        (order, index) => {

            const profit =
                calculateProfit(order);


            const row =
                document.createElement(
                    "tr"
                );


            row.innerHTML = `

                <td>
                    ${order.orderNumber}
                </td>

                <td>
                    ${order.customerName}
                </td>

                <td>
                    ${order.productName}
                </td>

                <td>
                    ₹${Number(
                        order.sellingPrice
                    ).toLocaleString()}
                </td>

                <td>

                    <span
                        class="
                        status
                        ${getStatusClass(
                            order.status
                        )}
                        "
                    >

                        ${order.status}

                    </span>

                </td>


                <td
                    class="
                    ${
                        profit >= 0
                            ? "profit-positive"
                            : "profit-negative"
                    }
                    "
                >

                    ${
                        profit >= 0
                            ? "+"
                            : ""
                    }

                    ₹${profit}

                </td>


                <td>

                    <select
                        class="status-select"

                        onchange="
                            updateOrderStatus(
                                ${index},
                                this.value
                            )
                        "
                    >

                        ${createStatusOptions(
                            order.status
                        )}

                    </select>

                </td>

            `;


            tableBody.appendChild(
                row
            );

        }
    );

}



/* ============================
   STATUS OPTIONS
============================ */

function createStatusOptions(
    currentStatus
) {

    const statuses = [

        "ORDERED",

        "PICKED_UP",

        "SHIPPED",

        "DELIVERED",

        "RETURNED",

        "RTO",

        "CANCELLED"

    ];


    return statuses
        .map(

            status => `

                <option
                    value="${status}"

                    ${
                        status ===
                        currentStatus

                            ? "selected"

                            : ""
                    }
                >

                    ${status}

                </option>

            `

        )
        .join("");

}



/* ============================
   UPDATE STATUS
============================ */

function updateOrderStatus(
    index,
    newStatus
) {

    const orders =
        getOrders();


    orders[index].status =
        newStatus;


    saveOrders(orders);


    loadOrdersTable();


    loadRecentOrders();


    loadLocalDashboard();

}



/* ============================
   RECENT ORDERS
============================ */

function loadRecentOrders() {

    const tableBody =
        document.getElementById(
            "recentOrdersBody"
        );


    if (!tableBody) {
        return;
    }


    const orders =
        getOrders()
            .slice(-5)
            .reverse();


    tableBody.innerHTML = "";


    orders.forEach(order => {


        const profit =
            calculateProfit(order);


        const row =
            document.createElement(
                "tr"
            );


        row.innerHTML = `

            <td>
                ${order.orderNumber}
            </td>

            <td>
                ${order.customerName}
            </td>

            <td>
                ${order.productName}
            </td>

            <td>

                <span
                    class="
                    status
                    ${getStatusClass(
                        order.status
                    )}
                    "
                >

                    ${order.status}

                </span>

            </td>


            <td>

                ₹${Number(
                    order.sellingPrice
                ).toLocaleString()}

            </td>


            <td
                class="
                ${
                    profit >= 0
                        ? "profit-positive"
                        : "profit-negative"
                }
                "
            >

                ${
                    profit >= 0
                        ? "+"
                        : ""
                }

                ₹${profit}

            </td>

        `;


        tableBody.appendChild(
            row
        );

    });

}



/* ============================
   PAGE START
============================ */

initializeOrders();

setupOrderForm();

loadOrdersTable();

loadRecentOrders();

loadDashboard();