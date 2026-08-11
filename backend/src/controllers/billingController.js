const crypto = require("crypto");
const Razorpay = require("razorpay");
const User = require("../models/User");

let razorpayClient = null;

const getRazorpay = () => {
    if (razorpayClient) return razorpayClient;
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) return null;
    razorpayClient = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
    return razorpayClient;
};

const createOrder = async (req, res, next) => {
    try {
        const razorpay = getRazorpay();
        if (!razorpay) {
            return res.status(500).json({ message: "Razorpay is not configured on the server yet." });
        }

        const order = await razorpay.orders.create({
            amount: 49900,
            currency: "INR",
            receipt: `wk_${req.user._id.toString().slice(-8)}_${Date.now()}`,
            notes: { userId: req.user._id.toString() },
        });

        res.status(200).json({
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            keyId: process.env.RAZORPAY_KEY_ID,
        });
    } catch (error) {
        next(error);
    }
};

const verifyPayment = async (req, res, next) => {
    try {
        if (!process.env.RAZORPAY_KEY_SECRET) {
            return res.status(500).json({ message: "Razorpay is not configured on the server yet." });
        }

        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({ message: "Missing payment verification fields." });
        }

        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest("hex");

        if (expectedSignature !== razorpay_signature) {
            return res.status(400).json({ message: "Payment verification failed." });
        }

        const user = await User.findById(req.user._id);
        user.plan = "pro";
        await user.save();

        res.status(200).json({ plan: "pro" });
    } catch (error) {
        next(error);
    }
};

module.exports = { createOrder, verifyPayment };