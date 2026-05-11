const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const cors = require("cors");
const authRoutes = require("./routes/auth")
const cartRoutes = require("./routes/cart")
const productRoutes = require("./routes/products")

const app = express();

app.use(express.json());
app.use(cors({
    origin: "http://127.0.0.1:5500",
    credentials: true
}));
app.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
});
app.use(session({
    secret: "techstore_secre",
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false
    }
}));

const Product = require("./models/Product");

async function seedProducts() {

    const count = await Product.countDocuments();

    // ✅ Only insert if empty
    if (count > 0) {
        // console.log("Products already exist");
        return;
    }

    const products = [
        {
            name: "Laptop",
            price: 800,
            quantity: 10,
            image: "laptop1.png"
        },
        {
            name: "Smartphone",
            price: 500,
            quantity: 15,
            image: "mobile1.png"
        },
        {
            name: "Headphones",
            price: 120,
            quantity: 20,
            image: "headphone1.png"
        },
        {
            name: "Ultrabook Laptop",
            price: 950,
            quantity: 8,
            image: "laptop1.png"
        },
        {
            name: "Android Phone",
            price: 450,
            quantity: 12,
            image: "mobile1.png"
        },
        {
            name: "Bluetooth Earbuds",
            price: 90,
            quantity: 25,
            image: "headphone1.png"
        }
    ];

    await Product.insertMany(products);

    // console.log("Products seeded successfully");
}
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);

mongoose.connect("mongodb://127.0.0.1:27017/techstore")
    .then(() => console.log("DB Connected"))
    .catch(err => console.log(err));

seedProducts();

app.listen(5000, () => console.log("Server running on 5000"));