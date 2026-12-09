import { brand, FREE_SHIPPING_THRESHOLD } from "@/constants/shared/brand.constants";

export type ContentSection = {
  heading: string;
  paragraphs: string[];
};

export type ContentPageData = {
  title: string;
  description: string;
  sections: ContentSection[];
};

const freeShipping = `₹${FREE_SHIPPING_THRESHOLD.toLocaleString("en-IN")}`;

export const contentPages = {
  payment: {
    title: "Payment Options",
    description: "How you can pay for your Funiro order, and how we keep payments safe.",
    sections: [
      {
        heading: "Ways to pay",
        paragraphs: [
          "You can pay by credit or debit card, UPI, net banking, or cash on delivery. All prices are in Indian rupees and include GST.",
          "Cash on delivery is available on orders up to ₹50,000. Larger orders need to be paid online before they ship.",
        ],
      },
      {
        heading: "Secure payments",
        paragraphs: [
          "Online payments are handled by our payment partner on their secure page. We never see or store your card number.",
          "Your order is confirmed only after the payment succeeds. If money leaves your account but the order fails, it is refunded automatically within 5–7 working days.",
        ],
      },
      {
        heading: "Delivery charges",
        paragraphs: [
          `Delivery is free on orders over ${freeShipping}. Below that, a small delivery charge is shown in your cart before you pay.`,
        ],
      },
    ],
  },
  returns: {
    title: "Returns",
    description: "Our returns and refunds policy for furniture bought from Funiro.",
    sections: [
      {
        heading: "10-day returns",
        paragraphs: [
          "If a piece isn't right for your home, you can return it within 10 days of delivery. It needs to be unused, in its original condition, and with all its parts.",
          "Made-to-order pieces and items in a custom finish can't be returned unless they arrive damaged.",
        ],
      },
      {
        heading: "Damaged or wrong items",
        paragraphs: [
          "Check your order when it arrives. If something is damaged or isn't what you ordered, tell us within 48 hours with a few photos, and we will replace or repair it at no cost.",
        ],
      },
      {
        heading: "How to return",
        paragraphs: [
          `Call us on ${brand.phones.tollFree} or write to us from the contact page with your order number. We will arrange a pickup from your home; you don't need to pack it yourself.`,
          "Refunds go back to your original payment method within 7 working days of the pickup. For cash on delivery orders, we refund to your bank account.",
        ],
      },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    description: "What personal information Funiro collects, why, and how we protect it.",
    sections: [
      {
        heading: "What we collect",
        paragraphs: [
          "When you place an order or create an account, we collect your name, phone number, email, and delivery address. When you write to us, we keep your message so we can reply.",
          "We also keep a record of your orders and your wishlist, so you can see them when you sign in.",
        ],
      },
      {
        heading: "How we use it",
        paragraphs: [
          "We use your details to deliver your order, keep you updated about it, and answer your questions. If you subscribe to our newsletter, we send you occasional emails about new pieces, and you can unsubscribe at any time.",
          "We never sell your information. We share it only with the partners who need it to complete your order, such as our payment and delivery partners.",
        ],
      },
      {
        heading: "Cookies and your choices",
        paragraphs: [
          "We use cookies to keep you signed in and to remember your cart. You can ask us to show, correct or delete the information we hold about you by contacting us.",
          `Funiro, ${brand.addressLines.join(", ")}.`,
        ],
      },
    ],
  },
} satisfies Record<string, ContentPageData>;
