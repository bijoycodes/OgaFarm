Dec 12, 2026

## **Meeting Dec 12, 2026 at 16:32 GMT+06:00**

### **Summary**

Oga Farm application design and infrastructure review aligned MVP scope and prioritized email authentication.

**Design and Authentication Strategy**  
The team approved high-contrast interface styles and guest browsing features. Email verification was prioritized over phone numbers to eliminate high ongoing messaging expenses.

**Logistics and Feature Scope**  
Bulk product imports and advanced AI integrations were deferred to reduce operational complexity and control costs. The team committed to incorporating customer weight-input forms for logistics quoting.

**Infrastructure and Repository Handover**  
App architecture mitigates international server latency through caching and lightweight data transfers. Repository ownership will be fully transferred upon project completion.

### **Decisions**

## Aligned

* **Email verification for user authentication** The participants agreed to use email instead of phone numbers for OTP delivery to avoid incurring extra third-party network provider costs.

* **Postponement of advanced AI and import features** The participants agreed to defer Excel product imports and advanced AI features to post-launch phases to prioritize the core MVP development.

* **Use Websockets for App Latency** The application will be built using websockets and APIs to manage data updates and mitigate latency issues.

### **Next steps**

- [ ] \[UCHE\] Review and confirm the main app UI flows: in Figma so Saif Uddin Bijoy can proceed with building the database schema and backend flow for the February MVP launch.

- [ ] \[Saif Uddin Bijoy\] Build the database schema and backend flow: for the main Agaffa app MVP once UCHE confirms the Figma UI flows, targeting a February launch.

- [ ] \[Saif Uddin Bijoy\] Use email instead of phone numbers for OTP verification: to avoid third-party network provider costs.

- [ ] \[Saif Uddin Bijoy\] Implement the cargo weight input form: allowing customers to enter load weight in kg to request delivery quotes and specify pickup locations with logistics partners such as Swift Express.

- [ ] \[Saif Uddin Bijoy\] Transfer the GitHub repository and conduct a walkthrough: with documentation for Chatpliance Consultancy upon completing development.

- [ ] \[Chatpliance Consultancy\] Send the updated data privacy policies: via email to Saif Uddin Bijoy to ensure the app aligns with the Nigerian constitution.

- [ ] \[Chatpliance Consultancy\] Prepare a well-organized document detailing the transporter workflow: and cargo quote requirements for Saif Uddin Bijoy before Tuesday.

### **Details**

**Meeting Opening and Setup**: UCHE and Saif Uddin Bijoy initiated the meeting to review design updates and system flows for the Oga Farm application. During the initial setup, UCHE experienced technical difficulties attempting to share their screen using the Firefox browser, which prevented screen sharing due to system permissions. UCHE resolved the issue by switching to Google Chrome and rejoining the meeting to present their screen.

---

**Legal Compliance Update**: UCHE shared an update regarding the platform's terms and policy documents, noting that they sent the policy documentation to a friend who is a legal practitioner in Nigeria. The objective is to review the language specifically to ensure it aligns with Nigerian legal standards and to determine if any necessary adjustments should be made.

---

**Design Review \- Branding and Accessibility**: Switching to the Figma design layout, UCHE reviewed the interface colors on page four and page five of the transport delivery designs. Saif Uddin Bijoy clarified that the background color choice for "agafa" was derived directly from the theme's local logo colors. UCHE expressed approval of the high-contrast black and white styling, noting that it improves readability for users.

---

**Design Review \- Guest Browsing Feature**: UCHE commended the inclusion of a "browse without an account" option within the application design. Saif Uddin Bijoy confirmed that this functionality allows potential buyers to view products without forcing them to create an account or sign in immediately.

---

**User Authentication and Verification Strategy**: The team evaluated user onboarding requirements for business owners, specifically addressing identity verification. While phone numbers and email addresses are both mandated, UCHE queried whether relying on email for One-Time Passwords (OTPs) would be more cost-effective for the company than SMS-based options. Saif Uddin Bijoy strongly advised prioritizing email verification over phone numbers. Saif Uddin Bijoy explained that phone-based OTPs require integration with global third-party telecommunication providers to deliver codes across different countries, incurring high ongoing expenses. Email was noted as a universally accessible alternative across mobile operating systems (Android and iOS) without incurring per-message network fees.

---

**Account Creation and Regulatory Advisories**: UCHE confirmed that updates were applied to the business owner account creation flow, noting the integration of the "goods advisory" notice directly at the registration stage to appropriately inform business owners upon setting up their accounts.

![][image1]

---

**Buyer-Farmer Communication System**: The discussion transitioned to the messaging mechanism available on individual farmer catalog pages. Saif Uddin Bijoy clarified that the current implementation is a direct, manual messaging feature where buyers submit inquiries and farmers write responses whenever available. Saif Uddin Bijoy emphasized that automated AI chatbots are not currently integrated into this channel to avoid imposing complex documentation requirements on farmers. Addressing UCHE's concern regarding potential message overload for busy farmers managing hundreds of inquiries, Saif Uddin Bijoy noted that established practices (such as Facebook business pages) rely on dedicated human staff. Saif Uddin Bijoy proposed adding a delegated "moderator" or "messenger" account role in a future phase once platform message volume justifies it, maintaining a simpler structure for the initial launch.

![][image2]

---

**AI Chatbot Integration Cost-Benefit Analysis**: UCHE proposed an AI chatbot feature that would restrict its responses strictly to a farmer's existing product catalog (vegetables, fruits, grains) while retaining user conversation history. Saif Uddin Bijoy advised against incorporating AI chat APIs in the initial launch. Saif Uddin Bijoy explained that connecting to LLM providers—such as OpenAI, Anthropic (Claude), or Hugging Face—requires purchasing API access keys that charge per message. At scale, these API fees would incur massive operational costs, which UCHE agreed to avoid given current startup budget constraints.

---

**Team Availability Context**: UCHE inquired about the absence of other team members, including Arifin and Aceive. Saif Uddin Bijoy stated that Aceive was present in the office sitting nearby, while Arifin was away visiting his family to assist with his newborn baby.

---

**Two-Step Order Delivery Verification Process**: The team reviewed the buyer account interface for tracking completed deliveries. Saif Uddin Bijoy detailed the security verification mechanism: upon purchasing an item, the buyer receives a unique delivery code at the top of their screen. When the transporter delivers the order, the buyer must provide this code to the driver. The driver enters the code into the app to receive delivery confirmation, which simultaneously notifies the farmer and marks the order as complete. UCHE noted that if the buyer fails to supply the code, the driver cannot mark the item as delivered.

![][image3]

---

**Post-Delivery Review and Photo Verification**: UCHE inquired about the photo upload functionality listed under the order confirmation section. Saif Uddin Bijoy explained that uploading a photo of the received item is an optional step performed by the recipient upon delivery to assist with product reviews. UCHE noted the system policy allowing users an 8-hour window post-delivery to report any issues before funds are released to the seller.

---

**Bulk Product Data Import (Excel/Word Integration)**: UCHE raised a feature request allowing farmers and suppliers to bulk-import product inventories from Word or Excel documents rather than manually entering each item, comparing it to an existing import tool in the "show up now" app. Saif Uddin Bijoy countered that implementing file parsing for complex agricultural listings is technically difficult and creates an operational burden, requiring strict adherence to standardized column headers. Saif Uddin Bijoy emphasized that images are critical for agricultural listings but cannot be embedded inside standard Excel sheets, unlike basic service catalogs. While UCHE stressed that manual entry creates user friction and drives away busy farmers, Saif Uddin Bijoy recommended deferring bulk uploads to a future version. Saif Uddin Bijoy outlined a future vision of building a Model Context Protocol (MCP) or LLM integration, allowing farmers to send raw text, photos, or spreadsheets directly to ChatGPT or mobile AI assistants to auto-populate their Oga Farm store listings.

---

**Software Lifecycle and Maintenance Overhead**: Saif Uddin Bijoy highlighted that adding advanced LLM features prematurely introduces extra infrastructure and licensing expenses. Saif Uddin Bijoy emphasized that software requires ongoing maintenance, continuous server hosting costs, and monitoring to prevent downtime. Saif Uddin Bijoy advocated for focusing strictly on a streamlined Minimum Viable Product (MVP) for the initial release to keep costs low and evaluate real user needs before expanding capabilities.

---

**Informational Support Chatbot Implementation**: UCHE asked about incorporating a customer support chatbot on the main platform to answer FAQs and route user queries. Saif Uddin Bijoy confirmed that an informational support chatbot situated in the lower right corner is straightforward to build. Saif Uddin Bijoy noted that the team could quickly deploy a third-party option (such as Zapier's chatbot tool) for the launch, with plans to construct a custom LangChain framework chatbot reading from internal PDF context files in a later phase. However, Saif Uddin Bijoy clarified that if the chatbot must dynamically switch between and connect users directly to specific farmers, a custom-built solution is required.

---

**Product Roadmap and Development Timeline**: Saif Uddin Bijoy outlined the development timeline, targeting February for the launch of the initial MVP version. Saif Uddin Bijoy stated that once UCHE gives final sign-off on the Figma designs and user flows, the team will proceed with constructing the backend architecture and database schema. New features—including AI tools, advanced chatbots, and bulk importing—will be systematically rolled out via updates over the 6 months following the initial MVP release.

---

**International Logistics and Shipping Integration**: The team discussed logistics capabilities, noting that the application currently only supports local transporter registration. UCHE sought clarity on handling international cargo and export quoting, referencing potential partnerships with shipping entities like Swift Express and DHL. During the meeting, UCHE placed a live phone call to a representative from Swift Express to clarify how parcel quotes are generated. The representative explained that customers measure and scan their items at home, inputting the estimated weight (in kilograms) into the online form to request a quote. The shipping company calculates the price based on established weight brackets (e.g., 0-5 kg rates) and transmits the formal quote to the user for payment. Physical weight verification occurs upon final handover at the shipping facility (e.g., DHL), with any weight discrepancies adjusted afterward.

![][image4]

---

**Logistics Interface Design Revisions**: Following the phone call, UCHE and Saif Uddin Bijoy reviewed the transportation screens in Figma. UCHE pointed out that while the interface currently tracks driver details, delivery proofs, loaded package quantities (e.g., 60 kg, 3 bags), and payouts, it lacks an upfront weight-input form for customers requesting shipping quotes. Saif Uddin Bijoy acknowledged the missing inputs, and UCHE emphasized that this functionality must be incorporated to support international freight partners like DHL who rely on exact dimensional and weight measurements.

---

**Logistics and Weight-Based Quoting Feature**: Chatpliance Consultancy highlighted a missing functional requirement for logistics partners like Swift Express, noting that while transporters specify their vehicle load capacities in their profiles (e.g., 1.5 tons), the platform lacks a customer form to input load weight (in kilograms) and request a shipping quote. Chatpliance Consultancy explained that without this feature, customers risk attempting to book loads that exceed vehicle capacities (triggering errors like "load too heavy"), and standby local logistics options will not be functional at launch—a critical failure since launching without ready logistics creates major operational headaches. Saif Uddin Bijoy committed to reviewing the missing form requirements, analyzing the HTML provided previously, and implementing a solution.

---

**Data Privacy Policies and Compliance**: Chatpliance Consultancy committed to sending updated data privacy policy documents via email to ensure strict alignment with the Nigerian constitution. Chatpliance Consultancy confirmed that external goods and services links are already functioning on the website for user self-review, but emphasized that a clear, dedicated data policy must be directly accessible within the mobile app itself.

---

**Data Center Latency and Architecture Performance**: Chatpliance Consultancy raised a concern regarding potential latency for Nigerian users given that the infrastructure/company is hosted in Canada. Saif Uddin Bijoy explained that latency will not be an issue for users with good internet connections because the app architecture relies on WebSockets for real-time updates and lightweight JSON API data transfers. Furthermore, Saif Uddin Bijoy detailed that the app utilizes internal mobile client caching, allowing previously visited pages to reload locally from internal settings rather than re-fetching from the browser/server.

![][image5]

---

**AI Connectivity and MCP Integration**: Chatpliance Consultancy inquired about the benefits and mechanics of connecting Facebook's Meta AI (referred to as Moose) to the application. Saif Uddin Bijoy explained that integrating external AI models—including Meta AI, ChatGPT, or Claude—requires building a Model Context Protocol (MCP), which acts as an open plug-in standard allowing third-party AI systems to interface with the app.

---

**GitHub Repository Ownership and Handover**: Chatpliance Consultancy asked whether Saif Uddin Bijoy required access to their GitHub account during backend development. Saif Uddin Bijoy clarified that they are currently maintaining the code in a private repository and will transfer complete repository ownership directly to Chatpliance Consultancy's profile upon project completion, revoking their own access post-transfer. Saif Uddin Bijoy also agreed to provide complete documentation and conduct a walkthrough session to train Chatpliance Consultancy on the codebase.

![][image6]

---

**Meeting Wrap-Up and Next Steps**: Chatpliance Consultancy expressed disappointment regarding unachieved import features but reaffirmed the goal of improving farmers' lives. Saif Uddin Bijoy requested that Chatpliance Consultancy document all discussed transport/logistics requirements into a well-organized reference document. Chatpliance Consultancy agreed to prepare and deliver the detailed breakdown before Tuesday, after which the meeting was formally concluded.

*You should review Gemini's notes to make sure they're accurate. [Get tips and learn how Gemini takes notes](https://support.google.com/meet/answer/14754931)*

*How is the quality of **these specific notes?** [Take a short survey](https://google.qualtrics.com/jfe/form/SV_5bXzKQfylMIhSXc?confid=b4VE7WUVYCArOSGkg-WKDxIYOAIIigIgABgECA&detailLevel=longer&hasImages=True&entryPoint=footerMain&isGoogler=False&lang=en-US) to let us know your feedback, including how helpful the notes were for your needs.*

[image1]: image1.png

[image2]: image2.png

[image3]: image3.png

[image4]: image4.png

[image5]: image5.png

[image6]: image6.png