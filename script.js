const menuToggle = document.querySelector(".menu-toggle");
const navActions = document.querySelector("#navActions");
const searchForm = document.querySelector(".search-bar");
const searchInput = searchForm.querySelector("input");
const productCards = document.querySelectorAll(".product-card");
const noProducts = document.querySelector("#noProducts");
const addButtons = document.querySelectorAll(".product-bottom button");
const cartButton = document.querySelector(".cart-btn");
const cartPanel = document.querySelector("#cartPanel");
const cartOverlay = document.querySelector("#cartOverlay");
const cartClose = document.querySelector(".cart-close");
const cartItems = document.querySelector("#cartItems");
const cartSummary = document.querySelector("#cartSummary");
const cartTotal = document.querySelector("#cartTotal");
const productModal = document.querySelector("#productModal");
const productModalOverlay = document.querySelector("#productModalOverlay");
const modalClose = document.querySelector(".modal-close");
const modalProductImage = document.querySelector("#modalProductImage");
const modalProductName = document.querySelector("#modalProductName");
const modalProductQuantity = document.querySelector("#modalProductQuantity");
const modalProductDescription = document.querySelector("#modalProductDescription");
const modalProductPrice = document.querySelector("#modalProductPrice");
const modalAddToCart = document.querySelector("#modalAddToCart");

const CART_STORAGE_KEY = "freshmart-cart";
let cart = loadCart();
let selectedModalProduct = null;

const productDescriptions = {
  "fresh-banana": "Naturally sweet bananas picked for daily freshness. Great for breakfast bowls, smoothies, and quick snacks.",
  "amul-taaza-milk": "Fresh toned milk for tea, coffee, cereal, and everyday cooking. Delivered chilled and ready for your kitchen.",
  "whole-wheat-bread": "Soft whole wheat bread with a hearty bite. Perfect for sandwiches, toast, and easy evening snacks.",
  "farm-potatoes": "Firm farm potatoes for curries, fries, cutlets, and home-style meals. A pantry essential for every kitchen.",
  "shimla-apple": "Crisp red apples with a balanced sweet-tart flavor. Ideal for lunch boxes, desserts, and healthy snacking.",
  "classic-salted-chips": "Crunchy salted chips made for quick snacking, movie nights, and party bowls.",
};

const formatPrice = (price) => `Rs. ${price}`;

function loadCart() {
  const savedCart = localStorage.getItem(CART_STORAGE_KEY);

  if (!savedCart) {
    return [];
  }

  try {
    return JSON.parse(savedCart);
  } catch {
    return [];
  }
}

function saveCart() {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

function getProductFromCard(card) {
  const name = card.querySelector("h3").textContent.trim();
  const quantity = card.querySelector(".quantity").textContent.trim();
  const priceText = card.querySelector(".product-bottom strong").textContent;
  const image = card.querySelector(".product-image img");

  return {
    id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
    image: image.src,
    imageAlt: image.alt,
    name,
    price: Number(priceText.replace(/\D/g, "")),
    quantityLabel: quantity,
  };
}

function addToCart(product) {
  const existingItem = cart.find((item) => item.id === product.id);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  updateCart();
  openCart();
}

function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);
  updateCart();
}

function increaseQuantity(productId) {
  const item = cart.find((cartItem) => cartItem.id === productId);

  if (item) {
    item.quantity += 1;
    updateCart();
  }
}

function decreaseQuantity(productId) {
  const item = cart.find((cartItem) => cartItem.id === productId);

  if (!item) {
    return;
  }

  if (item.quantity === 1) {
    removeFromCart(productId);
    return;
  }

  item.quantity -= 1;
  updateCart();
}

function getCartTotals() {
  return cart.reduce(
    (totals, item) => {
      totals.items += item.quantity;
      totals.price += item.price * item.quantity;
      return totals;
    },
    { items: 0, price: 0 }
  );
}

function renderCart() {
  const totals = getCartTotals();

  const checkoutBtn =
document.getElementById("checkoutBtn");

const checkoutModal =
document.getElementById("checkoutModal");

const checkoutOverlay =
document.getElementById("checkoutOverlay");

const checkoutItems =
document.getElementById("checkoutItems");

const checkoutTotal =
document.getElementById("checkoutTotal");

const checkoutForm =
document.getElementById("checkoutForm");

  cartSummary.textContent = `${totals.items} item${totals.items === 1 ? "" : "s"}`;
  cartTotal.textContent = formatPrice(totals.price);
  cartButton.textContent = totals.items ? `Cart (${totals.items})` : "My Cart";

  if (cart.length === 0) {
    cartItems.innerHTML = '<p class="empty-cart">Your cart is empty.</p>';
    return;
  }

  cartItems.innerHTML = cart
    .map(
      (item) => `
        <article class="cart-item">
          <img src="${item.image}" alt="${item.imageAlt}">
          <div>
            <h3>${item.name}</h3>
            <p class="cart-item-meta">${item.quantityLabel} | ${formatPrice(item.price)}</p>
            <div class="cart-item-actions">
              <div class="quantity-control" aria-label="Quantity for ${item.name}">
                <button type="button" data-action="decrease" data-id="${item.id}" aria-label="Decrease ${item.name}">-</button>
                <span>${item.quantity}</span>
                <button type="button" data-action="increase" data-id="${item.id}" aria-label="Increase ${item.name}">+</button>
              </div>
              <button class="remove-item" type="button" data-action="remove" data-id="${item.id}">
                Remove
              </button>
            </div>
          </div>
        </article>
      `
    )
    .join("");
}

function updateCart() {
  saveCart();
  renderCart();
}

function openCart() {
  cartPanel.classList.add("is-open");
  cartPanel.setAttribute("aria-hidden", "false");
  cartOverlay.hidden = false;
}

function closeCart() {
  cartPanel.classList.remove("is-open");
  cartPanel.setAttribute("aria-hidden", "true");
  cartOverlay.hidden = true;
}

function openProductModal(card) {
  const product = getProductFromCard(card);
  selectedModalProduct = product;

  modalProductImage.src = product.image;
  modalProductImage.alt = product.imageAlt;
  modalProductName.textContent = product.name;
  modalProductQuantity.textContent = product.quantityLabel;
  modalProductDescription.textContent =
    productDescriptions[product.id] || `${product.name} is a fresh daily essential available for quick delivery.`;
  modalProductPrice.textContent = formatPrice(product.price);

  productModal.classList.add("is-open");
  productModal.setAttribute("aria-hidden", "false");
  productModalOverlay.hidden = false;
}

function closeProductModal() {
  productModal.classList.remove("is-open");
  productModal.setAttribute("aria-hidden", "true");
  productModalOverlay.hidden = true;
}

function filterProducts() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  let visibleProducts = 0;

  productCards.forEach((card) => {
    const productName = card.querySelector("h3").textContent.toLowerCase();
    const quantity = card.querySelector(".quantity").textContent.toLowerCase();
    const isMatch = productName.includes(searchTerm) || quantity.includes(searchTerm);

    card.classList.toggle("is-hidden", !isMatch);

    if (isMatch) {
      visibleProducts += 1;
    }
  });

  noProducts.hidden = visibleProducts > 0;
}

// Toggle the mobile navigation menu.
menuToggle.addEventListener("click", () => {
  const isOpen = navActions.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
});

searchInput.addEventListener("input", filterProducts);

addButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const productCard = button.closest(".product-card");
    addToCart(getProductFromCard(productCard));
  });
});

productCards.forEach((card) => {
  card.addEventListener("click", (event) => {
    if (event.target.closest("button")) {
      return;
    }

    openProductModal(card);
  });
});

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");

  if (!button) {
    return;
  }

  const { action, id } = button.dataset;

  if (action === "increase") {
    increaseQuantity(id);
  }

  if (action === "decrease") {
    decreaseQuantity(id);
  }

  if (action === "remove") {
    removeFromCart(id);
  }
});

cartButton.addEventListener("click", openCart);
cartClose.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);
modalClose.addEventListener("click", closeProductModal);
productModalOverlay.addEventListener("click", closeProductModal);
modalAddToCart.addEventListener("click", () => {
  if (selectedModalProduct) {
    addToCart(selectedModalProduct);
    closeProductModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeCart();
    closeProductModal();
  }
});

renderCart();

const USERS_KEY = "freshmart-users";
const SESSION_KEY = "freshmart-session";

const authModal = document.getElementById("authModal");
const authOverlay = document.getElementById("authOverlay");
const openAuth = document.getElementById("openAuth");

const signupForm = document.getElementById("signupForm");
const loginForm = document.getElementById("loginForm");

const signupSection = document.getElementById("signupSection");
const loginSection = document.getElementById("loginSection");

const strength = document.getElementById("passwordStrength");

function getUsers(){
 return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
}

function saveUsers(users){
 localStorage.setItem(
   USERS_KEY,
   JSON.stringify(users)
 );
}

function isStrongPassword(password){

 const regex =
 /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;

 return regex.test(password);
}

document
.getElementById("signupPassword")
.addEventListener("input",e=>{

 const value=e.target.value;

 if(value.length<8){
  strength.textContent="Weak";
  strength.style.color="red";
 }
 else if(isStrongPassword(value)){
  strength.textContent="Strong";
  strength.style.color="green";
 }
 else{
  strength.textContent="Medium";
  strength.style.color="orange";
 }

});

signupForm.addEventListener("submit",e=>{

 e.preventDefault();

 const name =
 document.getElementById("signupName").value;

 const email =
 document.getElementById("signupEmail").value.trim();

 const password =
 document.getElementById("signupPassword").value;

 const confirm =
 document.getElementById("confirmPassword").value;

 if(!isStrongPassword(password)){
   alert("Password not strong enough");
   return;
 }

 if(password!==confirm){
   alert("Passwords do not match");
   return;
 }

 const users=getUsers();

 const exists=users.find(
  u=>u.email===email
 );

 if(exists){
   alert("Email already registered");
   return;
 }

 users.push({
   name,
   email,
   password
 });

 saveUsers(users);

 alert("Registration Successful");

 signupForm.reset();

 signupSection.style.display="none";
 loginSection.style.display="block";

});

loginForm.addEventListener("submit",e=>{

 e.preventDefault();

 const email =
 document.getElementById("loginEmail").value;

 const password =
 document.getElementById("loginPassword").value;

 const users=getUsers();

 const user=users.find(
  u=>u.email===email &&
     u.password===password
 );

 if(!user){
   alert("Invalid credentials");
   return;
 }

 localStorage.setItem(
   SESSION_KEY,
   JSON.stringify(user)
 );

 updateUserUI(user);

 closeAuth();

});

function updateUserUI(user) {

document.getElementById("userArea").innerHTML = `

<div class="profile-menu">

    <button class="profile-btn" id="profileBtn">

        <div class="profile-avatar">
            ${user.name.charAt(0).toUpperCase()}
        </div>

        <span>${user.name}</span>

        <i class="fa-solid fa-chevron-down"></i>

    </button>

    <div class="profile-dropdown" id="profileDropdown">

        <div class="profile-header">

            <div class="profile-avatar large">
                ${user.name.charAt(0).toUpperCase()}
            </div>

            <div>
                <h4>${user.name}</h4>
                <p>${user.email}</p>
            </div>

        </div>

        <hr>

        <a href="#" class="profile-link">
            <i class="fa-regular fa-user"></i>
            My Profile
        </a>

        <a href="#" class="profile-link">
            <i class="fa-solid fa-gear"></i>
            Settings
        </a>

        <hr>

        <button class="logout-btn" onclick="logout()">
            <i class="fa-solid fa-right-from-bracket"></i>
            Logout
        </button>

    </div>

</div>

`;

setupProfileDropdown();
}

function setupProfileDropdown() {

    const btn =
        document.getElementById("profileBtn");

    const dropdown =
        document.getElementById("profileDropdown");

    if (!btn) return;

    btn.addEventListener("click", (e) => {

        e.stopPropagation();

        dropdown.classList.toggle("active");

    });

    document.addEventListener("click", () => {

        dropdown.classList.remove("active");

    });
}

// ================= AUTH MODAL =================

// Open Login Popup
function openAuthModal() {
    authModal.style.display = "block";
    authOverlay.style.display = "block";
}

// Close Login Popup
function closeAuth() {
    authModal.style.display = "none";
    authOverlay.style.display = "none";
}

// Open popup when Login button clicked
openAuth.addEventListener("click", openAuthModal);

// Close popup when clicking outside
authOverlay.addEventListener("click", closeAuth);

// Switch Login -> Signup
document.getElementById("showSignup")
.addEventListener("click", () => {
    loginSection.style.display = "none";
    signupSection.style.display = "block";
});

// Switch Signup -> Login
document.getElementById("showLogin")
.addEventListener("click", () => {
    signupSection.style.display = "none";
    loginSection.style.display = "block";
});

// Show / Hide Password
document.querySelectorAll(".toggle-password")
.forEach(btn => {

    btn.addEventListener("click", () => {

        const input =
        document.getElementById(
            btn.dataset.target
        );

        if(input.type === "password"){
            input.type = "text";
        } else {
            input.type = "password";
        }

    });

});

// Logout
function logout() {

    localStorage.removeItem(SESSION_KEY);

    document.getElementById("userArea").innerHTML = `
        <button class="login-btn" id="openAuth" type="button">
            Login
        </button>
    `;

    document
    .getElementById("openAuth")
    .addEventListener("click", openAuthModal);
}

// Auto Login After Refresh
const currentUser =
JSON.parse(
    localStorage.getItem(SESSION_KEY)
);

if(currentUser){
    updateUserUI(currentUser);
}

// =====================
// CHECKOUT
// =====================

function openCheckout(){

    if(cart.length===0){

        alert(
            "Your cart is empty!"
        );

        return;
    }

    const totals =
    getCartTotals();

    checkoutItems.textContent =
    `Items : ${totals.items}`;

    checkoutTotal.textContent =
    `Total : ₹${totals.price}`;

    checkoutModal.style.display =
    "block";

    checkoutOverlay.style.display =
    "block";
}

function closeCheckout(){

    checkoutModal.style.display =
    "none";

    checkoutOverlay.style.display =
    "none";
}

checkoutBtn.addEventListener(
    "click",
    openCheckout
);

checkoutOverlay.addEventListener(
    "click",
    closeCheckout
);

checkoutForm.addEventListener(
    "submit",
    function(e){

        e.preventDefault();

        const name =
        document
        .getElementById(
            "customerName"
        ).value.trim();

        const phone =
        document
        .getElementById(
            "customerPhone"
        ).value.trim();

        const address =
        document
        .getElementById(
            "customerAddress"
        ).value.trim();

        if(!/^[6-9]\d{9}$/.test(phone)){

            alert(
             "Enter valid mobile number"
            );

            return;
        }

        const payment =
        document.querySelector(
            'input[name="payment"]:checked'
        ).value;

        const totals =
        getCartTotals();

        alert(

`Order Placed Successfully 🎉

Customer :
${name}

Phone :
${phone}

Payment :
${payment}

Total :
₹${totals.price}

Delivery Address :
${address}`

        );

        cart=[];

        updateCart();

        closeCheckout();

        closeCart();

        checkoutForm.reset();
    }
);

document
.getElementById("forgotPassword")
.addEventListener("click", () => {

    const email = prompt(
        "Enter your registered email:"
    );

    if (!email) return;

    const users = getUsers();

    const user = users.find(
        u => u.email === email
    );

    if (!user) {

        alert(
            "Email not found!"
        );

        return;
    }

    const newPassword = prompt(
        "Enter new password:"
    );

    if (!newPassword) return;

    if (!isStrongPassword(newPassword)) {

        alert(
            "Password must contain:\n\n" +
            "✓ 8+ characters\n" +
            "✓ Uppercase letter\n" +
            "✓ Lowercase letter\n" +
            "✓ Number\n" +
            "✓ Special character"
        );

        return;
    }

    user.password = newPassword;

    saveUsers(users);

    alert(
        "Password updated successfully!"
    );

});
