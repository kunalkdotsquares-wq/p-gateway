const mongoose = require("mongoose");

const { Schema } = mongoose;

const SubscriptionSchema = new Schema(
  {
    id: {
      type: String, // UUID stored as string
      required: true,
      unique: true,
      index: true,
    },
    user_id: {
      type: String, // UUID
      required: true,
      index: true,
    },
    stripe_customer_id: {
      type: String,
      index: true,
    },
    stripe_subscription_id: {
      type: String,
      index: true,
    },
    plan_id: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      required: true,
      enum: [
        "active",
        "trialing",
        "past_due",
        "canceled",
        "incomplete",
        "incomplete_expired",
        "unpaid",
      ],
      index: true,
    },
    current_period_end: {
      type: Date,
      index: true,
    },
  },
  {
    timestamps: {
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
    versionKey: false,
  }
);

// Compound index example (common Stripe query)
SubscriptionSchema.index({
  user_id: 1,
  status: 1,
});

module.exports = mongoose.model("Subscription", SubscriptionSchema);
