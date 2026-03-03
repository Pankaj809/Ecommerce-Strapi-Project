import { getPaymentMethods } from "@/lib/strapi";
import CheckoutClient from "./CheckoutClient";

export default async function CheckoutPage() {
    // Fetch payment methods on the server to securely use STRAPI environment variables
    const paymentMethods = await getPaymentMethods();

    return <CheckoutClient paymentMethods={paymentMethods} />;
}
