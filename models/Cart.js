const mongoose = require("mongoose");

const CartSchema = new mongoose.Schema({
    userId: String,
    items: [
        {
            name: String,
            price: Number,
            quantity: Number
        }
    ]
});

module.exports = mongoose.model("Cart", CartSchema);