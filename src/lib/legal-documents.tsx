import type { LegalDocument } from "@/components/storefront/legal-page";

const updated = "19 December 2026";

const legalDocuments: Record<string, LegalDocument> = {
  privacy: {
    slug: "privacy-policy",
    label: "Privacy Policy",
    title: "Your privacy matters",
    eyebrow: "Privacy policy",
    description:
      "A clear explanation of the information we collect, why we need it and how we handle it.",
    updated,
    sections: [
      {
        id: "who-we-are",
        title: "Who we are",
        content: (
          <>
            <p>
              NextChapter is an online bookstore serving customers in Lebanon.
              In this policy, “we”, “us” and “our” refer to the operator of
              NextChapter.
            </p>
            <p>
              Legal business name: Next Chapter. For privacy questions, contact
              us at contact@nextchapter.com.
            </p>
          </>
        ),
      },
      {
        id: "information-we-collect",
        title: "Information we collect",
        content: (
          <>
            <p>Depending on how you use our website, we may collect:</p>
            <ul>
              <li>
                Contact details, such as your name, phone number and email
                address.
              </li>
              <li>
                Delivery information, such as your city, address, building
                details and delivery instructions.
              </li>
              <li>
                Order information, including the books ordered, quantities,
                prices, order status and payment status.
              </li>
              <li>
                Messages and information you choose to share when contacting us
                through WhatsApp, email or other channels.
              </li>
              <li>
                Basic technical information, such as browser type, device
                information and website usage data, where collected.
              </li>
            </ul>
            <p>
              We do not ask you to create a customer account to browse or place
              an order through the store.
            </p>
          </>
        ),
      },
      {
        id: "how-we-use-information",
        title: "How we use your information",
        content: (
          <>
            <p>We use relevant information to:</p>
            <ul>
              <li>Receive, process and manage your orders.</li>
              <li>Contact you about order confirmation and delivery.</li>
              <li>Arrange delivery with the relevant delivery provider.</li>
              <li>Respond to questions, complaints and support requests.</li>
              <li>
                Protect the website and prevent misuse or fraudulent orders.
              </li>
              <li>
                Meet applicable legal, accounting and record-keeping
                requirements.
              </li>
            </ul>
            <p>
              We will not use your contact information for unrelated marketing
              without an appropriate legal basis or permission where required.
            </p>
          </>
        ),
      },
      {
        id: "sharing",
        title: "When information is shared",
        content: (
          <>
            <p>
              We may share the minimum information necessary with service
              providers involved in operating the store, such as website
              hosting, infrastructure, email delivery and delivery providers.
            </p>
            <p>
              If you choose to contact us or complete an order through WhatsApp,
              information you send is also processed by WhatsApp under its own
              terms and privacy policy.
            </p>
            <p>
              We may disclose information when required by law or when
              reasonably necessary to protect our rights, customers or services.
            </p>
            <p>Service providers actually used by the store: - Railway.</p>
          </>
        ),
      },
      {
        id: "storage-security",
        title: "Storage and security",
        content: (
          <>
            <p>
              We take reasonable technical and organisational steps to protect
              personal information against unauthorised access, loss, misuse or
              disclosure.
            </p>
            <p>
              No website or electronic transmission can be guaranteed to be
              completely secure. Please avoid sending payment card details,
              passwords or other sensitive information through ordinary
              messages.
            </p>
            <p>
              We retain information for as long as reasonably necessary for
              order fulfilment, customer support, legal obligations and
              legitimate business records. Retention periods depend on the type
              of information and applicable requirements.
            </p>
          </>
        ),
      },
      {
        id: "your-choices",
        title: "Your choices and requests",
        content: (
          <>
            <p>
              You may contact us to ask about personal information associated
              with you, request correction of inaccurate details or raise an
              objection to certain uses of your information, subject to
              applicable law.
            </p>
            <p>
              Contact: +961 81 674 891. We may need to verify your identity
              before responding to a request.
            </p>
          </>
        ),
      },
      {
        id: "changes",
        title: "Changes to this policy",
        content: (
          <p>
            We may update this policy as our store, services or legal
            obligations change. The latest version will be published on this
            page with its updated date.
          </p>
        ),
      },
    ],
  },

  cookies: {
    slug: "cookie-policy",
    label: "Cookie Policy",
    title: "A better browsing experience",
    eyebrow: "Cookie policy",
    description:
      "How cookies and similar technologies may be used when you visit NextChapter.",
    updated,
    sections: [
      {
        id: "what-are-cookies",
        title: "What are cookies?",
        content: (
          <p>
            Cookies are small files stored by your browser. Similar
            technologies, including local storage, can also save information on
            your device to support website functionality.
          </p>
        ),
      },
      {
        id: "how-we-use-them",
        title: "How this website uses them",
        content: (
          <>
            <p>
              NextChapter may use essential browser storage to remember shopping
              cart contents and support core website functionality. Our shopping
              cart may use local storage rather than a traditional cookie.
            </p>
            <p>
              If analytics, advertising or other optional tracking tools are
              introduced, this policy will be updated to identify those tools
              and explain their purpose.
            </p>
          </>
        ),
      },
      {
        id: "types",
        title: "Types of technologies",
        content: (
          <>
            <ul>
              <li>
                <strong>Essential storage:</strong> supports core functions such
                as remembering your cart or maintaining security.
              </li>
              <li>
                <strong>Analytics:</strong> may help us understand visits and
                improve the store, if enabled.
              </li>
              <li>
                <strong>Advertising:</strong> may be used for advertising
                measurement or personalisation, if introduced.
              </li>
            </ul>
            <p>
              We will not describe optional analytics or advertising tools as
              active unless they are actually installed and operating.
            </p>
          </>
        ),
      },
      {
        id: "managing",
        title: "Managing your preferences",
        content: (
          <p>
            You can manage or clear cookies and local storage through your
            browser settings. Clearing local storage may remove saved cart
            contents and other preferences. Where consent is legally required
            for optional technologies, we will provide an appropriate way to
            manage those choices.
          </p>
        ),
      },
      {
        id: "third-party",
        title: "Third-party services",
        content: (
          <p>
            Links or embedded services from third parties may use their own
            cookies or similar technologies. Their use is governed by their
            respective privacy and cookie policies.
          </p>
        ),
      },
      {
        id: "updates",
        title: "Updates",
        content: (
          <p>
            We may update this policy when our website technologies change.
            Please check this page for the latest version.
          </p>
        ),
      },
    ],
  },

  terms: {
    slug: "terms-and-conditions",
    label: "Terms & Conditions",
    title: "The ground rules",
    eyebrow: "Terms & conditions",
    description:
      "The terms that apply when browsing NextChapter and placing an order with us.",
    updated,
    sections: [
      {
        id: "agreement",
        title: "Agreement to these terms",
        content: (
          <p>
            By accessing or using NextChapter, you agree to these terms and the
            policies linked from this page. If you do not agree, please do not
            use the website.
          </p>
        ),
      },
      {
        id: "store-information",
        title: "About the store",
        content: (
          <p>
            NextChapter is an online bookstore. Seller identity and contact
            information: - NextChapter - contact@nextchapter.com
          </p>
        ),
      },
      {
        id: "products-prices",
        title: "Products and prices",
        content: (
          <>
            <p>
              We aim to display accurate book descriptions, images, prices,
              currencies and availability. Minor differences in cover artwork or
              printing may occur between editions.
            </p>
            <p>
              Prices and promotions are displayed on the relevant product or
              deal page. Delivery charges and other applicable costs will be
              communicated before an order is finalised.
            </p>
            <p>
              If a listing contains an obvious error or an item is unavailable,
              we will contact you to explain the situation and discuss the
              available options before proceeding.
            </p>
          </>
        ),
      },
      {
        id: "orders",
        title: "Orders and confirmation",
        content: (
          <>
            <p>
              Submitting an order request does not necessarily mean that the
              order has been accepted. We may contact you to confirm product
              availability, delivery details and payment arrangements.
            </p>
            <p>
              An order is considered confirmed when NextChapter communicates its
              acceptance through an appropriate confirmation message or other
              agreed channel.
            </p>
            <p>
              Please provide accurate contact and delivery information. We
              cannot guarantee successful delivery when the information supplied
              is incomplete or incorrect.
            </p>
          </>
        ),
      },
      {
        id: "payment",
        title: "Payment",
        content: (
          <p>
            Available payment methods will be shown or communicated during the
            ordering process. These may include cash on delivery or supported
            local payment services. An order's payment status will be
            communicated separately from its fulfilment status.
          </p>
        ),
      },
      {
        id: "acceptable-use",
        title: "Acceptable use",
        content: (
          <p>
            You agree not to misuse the website, interfere with its operation,
            attempt unauthorised access, submit fraudulent orders or use the
            website for unlawful purposes.
          </p>
        ),
      },
      {
        id: "intellectual-property",
        title: "Website content",
        content: (
          <p>
            Website design, branding, text and original materials belonging to
            NextChapter may not be copied or used commercially without
            permission. Book covers, titles and other third-party materials
            remain the property of their respective rights holders.
          </p>
        ),
      },
      {
        id: "liability",
        title: "Liability and applicable law",
        content: (
          <p>
            Nothing in these terms is intended to exclude rights or remedies
            that cannot lawfully be excluded. These terms are governed by the
            applicable laws of Lebanon, subject to mandatory consumer
            protections and the jurisdiction of competent courts.
          </p>
        ),
      },
      {
        id: "changes",
        title: "Changes to these terms",
        content: (
          <p>
            We may revise these terms from time to time. Updated terms will be
            published on this page with a revised date.
          </p>
        ),
      },
    ],
  },

  refunds: {
    slug: "refund-policy",
    label: "Refund & Returns",
    title: "When things aren't right",
    eyebrow: "Refund & returns",
    description:
      "Our approach to damaged books, incorrect orders, returns and refunds.",
    updated,
    sections: [
      {
        id: "our-approach",
        title: "Our approach",
        content: (
          <p>
            We want every book to reach you in the condition and edition
            described. If something is wrong with your order, contact us so we
            can review it and work toward a fair resolution.
          </p>
        ),
      },
      {
        id: "damaged",
        title: "Damaged or defective books",
        content: (
          <>
            <p>
              If a book arrives damaged or defective, contact us as soon as
              reasonably possible. Include your order reference, a description
              of the issue and clear photographs where possible.
            </p>
            <p>
              Depending on the circumstances and applicable law, available
              remedies may include a replacement, repair where appropriate or a
              refund.
            </p>
          </>
        ),
      },
      {
        id: "incorrect",
        title: "Incorrect or missing items",
        content: (
          <p>
            If you receive a different book, an incorrect quantity or an item is
            missing, contact us with your order reference. We will review the
            order and arrange an appropriate correction where the issue is
            confirmed.
          </p>
        ),
      },
      {
        id: "change-of-mind",
        title: "Change-of-mind returns",
        content: (
          <p>
            Lebanese Consumer Protection Law No. 659/2005 provides a withdrawal
            framework for certain distance sales, with exceptions that include
            newspapers, magazines and publications, particularly books. This
            does not remove rights relating to goods that are defective,
            incorrect or do not conform to the order. We will assess requests in
            accordance with applicable law.
          </p>
        ),
      },
      {
        id: "how-to-request",
        title: "How to request help",
        content: (
          <>
            <p>Contact us with the following information:</p>
            <ul>
              <li>Your order reference.</li>
              <li>The name and quantity of the affected book.</li>
              <li>A description of the problem.</li>
              <li>Photographs, if the item is damaged or incorrect.</li>
            </ul>
            <p>Contact: +961 81 674 891 | contact@nextchapter.com.</p>
          </>
        ),
      },
      {
        id: "refund-processing",
        title: "Refund processing",
        content: (
          <p>
            If a refund is approved, we will explain the amount, method and
            expected processing arrangements. The timing may depend on the
            original payment method and any payment provider involved.
          </p>
        ),
      },
      {
        id: "delivery-costs",
        title: "Delivery costs",
        content: (
          <p>
            Responsibility for delivery or return costs will depend on the
            reason for the return and applicable consumer law. We will explain
            any applicable costs before arranging a return.
          </p>
        ),
      },
    ],
  },

  shipping: {
    slug: "shipping-policy",
    label: "Shipping & Delivery",
    title: "From our shelves to you",
    eyebrow: "Shipping & delivery",
    description:
      "What to expect when we prepare, dispatch and deliver your books.",
    updated,
    sections: [
      {
        id: "delivery-area",
        title: "Where we deliver",
        content: (
          <p>
            NextChapter currently serves delivery locations in Lebanon.
            Availability depends on the delivery zones configured at the time of
            your order. Please contact us if your location is not listed or you
            are unsure whether delivery is available.
          </p>
        ),
      },
      {
        id: "methods",
        title: "Delivery methods",
        content: (
          <p>
            Available options may include standard delivery, express delivery
            and store pickup where offered. The options available to you will
            depend on your delivery location and will be communicated during
            checkout or order confirmation.
          </p>
        ),
      },
      {
        id: "fees",
        title: "Delivery fees",
        content: (
          <p>
            Delivery fees depend on the selected method and delivery zone.
            Applicable charges will be shown or confirmed before you finalise
            your order. No example price on this page should be treated as a
            binding delivery quote.
          </p>
        ),
      },
      {
        id: "timing",
        title: "Estimated delivery times",
        content: (
          <p>
            Estimated delivery times are provided as a guide and may vary
            according to location, courier availability, public holidays,
            weather, road conditions and other circumstances outside our
            control. We will contact you if we become aware of a significant
            delay.
          </p>
        ),
      },
      {
        id: "delivery-details",
        title: "Delivery information",
        content: (
          <p>
            Please provide a complete address, a working phone number and
            helpful directions or a nearby landmark. Someone should be available
            to receive the order at the agreed location and time.
          </p>
        ),
      },
      {
        id: "failed-delivery",
        title: "Failed delivery",
        content: (
          <p>
            If a delivery cannot be completed because the address is incorrect,
            the recipient is unavailable or the courier cannot reach the
            location, we will contact you to discuss another delivery attempt or
            an alternative arrangement. Additional charges, if any, will be
            communicated before proceeding.
          </p>
        ),
      },
      {
        id: "pickup",
        title: "Store pickup",
        content: (
          <p>
            If store pickup is offered for your order, we will confirm the
            collection location and when the order is ready. Please wait for
            confirmation before travelling to collect it.
          </p>
        ),
      },
    ],
  },

  cancellation: {
    slug: "cancellation-policy",
    label: "Cancellation Policy",
    title: "Plans can change",
    eyebrow: "Cancellation policy",
    description:
      "How to request an order cancellation and what happens after your request.",
    updated,
    sections: [
      {
        id: "before-processing",
        title: "Before your order is processed",
        content: (
          <p>
            If you need to cancel an order, contact us as soon as possible and
            include your order reference. We will check its current status and
            let you know whether cancellation is still possible.
          </p>
        ),
      },
      {
        id: "after-dispatch",
        title: "After dispatch",
        content: (
          <p>
            Once an order has been handed to a delivery provider, it may no
            longer be possible to stop the shipment. Contact us and we will
            explain the available options, taking account of applicable law and
            the circumstances of the order.
          </p>
        ),
      },
      {
        id: "how-to-cancel",
        title: "How to request cancellation",
        content: (
          <>
            <p>Please provide:</p>
            <ul>
              <li>Your order reference.</li>
              <li>The name used when placing the order.</li>
              <li>A phone number where we can reach you.</li>
            </ul>
            <p>Contact us at +961 81 674 891 | contact@nextchapter.com.</p>
          </>
        ),
      },
      {
        id: "refunds",
        title: "Payments and refunds",
        content: (
          <p>
            If you have already paid and your cancellation is accepted, we will
            explain the refund amount and method. Refund timing may depend on
            the payment method and any provider involved.
          </p>
        ),
      },
      {
        id: "rights",
        title: "Your legal rights",
        content: (
          <p>
            Nothing in this policy limits mandatory rights or remedies available
            under applicable consumer protection law.
          </p>
        ),
      },
    ],
  },
};

export default legalDocuments;
