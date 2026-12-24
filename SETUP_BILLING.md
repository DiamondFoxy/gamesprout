# Billing setup

> **Do not switch on real payments with these steps as they are.** They describe the plans before December 2026: Learner Plus (now Plus) by the week, and Creator Tier (now Pro) by the month or year. The app now has Student, Plus and Pro, each by the month or year. Before going live, give each of the six prices its own ID, change `supabase/functions/billing` and `stripe-webhook` to match, and test them in Stripe's test mode. Student and Plus both give the `plus` role.

Learner Plus is the weekly plan (1.000 BHD a week). Creator Tier keeps the monthly and yearly prices. The app shows the prices from Admin → Plans & Pricing.

## Stripe (web)

1. In the Stripe dashboard, create a recurring price of **1.000 BHD every week** on a "Learner Plus" product.
2. Add its price ID to the Supabase function secrets beside the existing monthly and yearly prices:

   ```
   supabase secrets set STRIPE_PRICE_WEEKLY=price_...
   ```

3. Deploy the functions again: `supabase functions deploy billing stripe-webhook`.

The webhook maps `STRIPE_PRICE_WEEKLY` to Learner Plus, and the monthly and yearly prices to Creator Tier.

## RevenueCat (Android and iOS)

1. Create a weekly subscription product in Google Play Console and App Store Connect.
2. In RevenueCat, attach it to a new entitlement named `plus`, or name it something else and set `REVENUECAT_PLUS_ENTITLEMENT` to that name.
3. Add the product to the current offering as the **Weekly** package. The app reads `offering.weekly`.

## Database

Apply the migration `supabase/migrations/202612150001_learner_plus.sql` with `supabase db push`. It adds the `plus` role, the `tier` column on entitlements and the `has_plus()` check. Administrators can also give someone Learner Plus in Admin → People.
