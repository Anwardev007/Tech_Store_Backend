
const router = require("express").Router();
const Cart = require("../models/Cart");
const Product = require("../models/Product");

//  ADD TO CART
router.post("/add", async (req, res) => {

    if (!req.session.user) {
        return res.status(401).send("Please login first");
    }

    const userId = req.session.user;
    const { name, price, quantity } = req.body;

    //  ensure quantity is valid
    const qty = parseInt(quantity) || 1;

    let cart = await Cart.findOne({ userId });

    if (!cart) {
        cart = new Cart({ userId, items: [] });
    }

    const product = await Product.findOne({ name });

    // check stock properly
    if (!product || product.quantity < qty) {
        return res.status(400).send("Not enough stock");
    }

    let item = cart.items.find(i => i.name === name);

    // 🔥 Reduce stock by selected quantity
    await Product.updateOne(
        { name },
        { $inc: { quantity: -qty } }
    );

    if (item) {
        item.quantity += qty;
    } else {
        cart.items.push({ name, price, quantity: qty });
    }

    await cart.save();

    res.send("Added to cart");
});

// GET CART
router.get("/", async (req, res) => {

    if (!req.session.user) {
        return res.status(401).send("Login required");
    }

    const cart = await Cart.findOne({ userId: req.session.user });

    res.json(cart ? cart.items : []);
});

// REMOVE ITEM
router.post("/remove", async (req, res) => {

    const userId = req.session.user;
    const { name } = req.body;

    const cart = await Cart.findOne({ userId });

    const item = cart.items.find(i => i.name === name);

    if (!item) return res.send("Item not found");

    // 🔥 Restore stock
    await Product.updateOne(
        { name },
        { $inc: { quantity: item.quantity } }
    );

    cart.items = cart.items.filter(i => i.name !== name);

    await cart.save();

    res.send("Item removed");
});

router.post("/checkout", async (req, res) => {

    if (!req.session.user) {
        return res.status(401).send("Please login first");
    }

    const userId = req.session.user;

    const cart = await Cart.findOne({ userId });

    if (!cart || cart.items.length === 0) {
        return res.status(400).send("Cart is empty");
    }

    // ✅ iterate correctly
    for (let item of cart.items) {

        const product = await Product.findOne({ name: item.name });

        if (!product) {
            return res.status(400).send(`Product not found: ${item.name}`);
        }

        if (product.quantity < 0) {
            return res.status(400).send(`Stock issue for ${item.name}`);
        }
    }

    // ✅ clear cart after checkout
    cart.items = [];
    await cart.save();

    res.send("Order placed successfully");
});

module.exports = router;