-- Remove Stripe-specific payment intent tracking.
ALTER TABLE "Order" DROP COLUMN IF EXISTS "stripeIntentId";
