// routes/products.js

const router = require("express").Router();
const Product = require("../models/Product");

//  GET all products
router.get("/", async (req, res) => {
    try {
        const products = await Product.find();
        res.json(products);
    } catch (err) {
        res.status(500).send(err.message);
    }
});


// ADD product (for testing / admin)
router.post("/add", async (req, res) => {
    try {
        const existing = await Product.findOne({ name: req.body.name });

        if (existing) {
            return res.send("Product already exists: " + req.body.name);
        }

        const newProduct = new Product(req.body);
        await newProduct.save();

        res.send("Product added");
    } catch (err) {
        res.status(500).send(err.message);
    }
});


//  REDUCE quantity (used in checkout)
router.post("/reduce", async (req, res) => {
    try {
        const { name, quantity } = req.body;

        await Product.updateOne(
            { name: name },
            { $inc: { quantity: -quantity } }
        );

        res.send("Stock updated");
    } catch (err) {
        res.status(500).send(err.message);
    }
});

module.exports = router;