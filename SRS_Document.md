Final Year Project
 
Software Requirements Specification
FYP Team
Muneeb Arif		22F-3881
Ahsan Saeed		22F-8804
Abdul Haseeb Zubair	22F-3621

Supervised by
Muhammad Haseeb Arshad
 
Department of Computer Science
National University of Computer and Emerging Science
Chinot, Pakistan 
2025
 
Table of Contents
1.	Introduction	1
2.	Vision Document	2
2.1.	Problem Statement	2
2.2.	Business Opportunity	3
2.3.	Objectives	3
2.4.	Scope	4
2.5.	Constraints	4
2.6.	Stakeholder and User Descriptions	5
2.6.1.	Market Demographics	5
2.6.2.	User Environment	5
2.6.3.	Stakeholder Profiles	6
2.6.3.1.	Supervisor Team	6
2.6.3.2.	Development Team	7
2.6.3.3.	End Users	8
2.6.4.	Stakeholder Summary	10
3.	Software Requirements Specification	11
3.1.	System Features	11
3.2.	Functional Requirements	12
3.2.1.	Authentication and Multi-Tenant Management	12
3.2.2.	Vendor Management	12
3.2.3.	Vendor Portal	12
3.2.4.	Bidding and RFQ Management	12
3.2.5.	Contract Management	13
3.2.6.	Purchase Order (PO) Workflow	13
3.2.7.	Invoice Management and Matching	13
3.2.8.	Spend Insights and Analytics (AI)	13
3.2.9.	Vendor Risk Scoring (AI)	14
3.2.10.	Delay Prediction (AI)	14
3.2.11.	Notifications and Alerts	14
3.2.12.	Reports and Dashboards	14
3.2.13.	ERP Integration	15
3.2.14.	User Roles and Access Permissions	15
3.2.15.	Audit and Activity Tracking	15
3.2.16.	Data Visualization	15
3.2.17.	AI Chatbot Interaction	16
3.3.	Non-Functional Requirements	16
3.3.1.	User-Friendly Interface	16
3.3.2.	Security and Access Control	16
3.3.3.	Performance	16
3.3.4.	Reliability and Availability	17
3.3.5.	Scalability	17
3.3.6.	Maintainability	17
3.3.7.	Data Integrity	17
3.3.8.	Compatibility	17
4.	Use Case Models	18
4.1.	Use Case Diagram	18
4.2.	Expanded Use Cases	19
4.2.1.	Register / Login	19
4.2.2.	Manage Vendor Profiles	20
4.2.3.	Create Request for Quotation (RFQ)	21
4.2.4.	Submit Bid	22
4.2.5.	Approve and Compare Bids	23
4.2.6.	Create Purchase Order (PO)	24
4.2.7.	Upload and Match Invoice	25
4.2.8.	Perform Spend Analysis (AI)	26
4.2.9.	Predict Vendor Risk	27
4.2.10.	Manage Contracts	28
4.2.11.	Generate Reports and Dashboards	29
4.2.12.	AI Chatbot Interaction	30
4.3.	High Level Use Cases	31
5.	Activity Diagrams	33
5.1.	Register/Login	33
5.2.	Generate Report	34
5.3.	Spend Analysis	35
5.4.	Compare Bid	36
5.5.	Vendor Selection	37
5.6.	Purchase Order	38
5.7.	Invoice/bid Upload	39
5.8.	Email verification	40
5.9.	Add/Edit/Delete Vendor	41
6.	SSD Diagrams	42
6.1.	Add Vendor	42
6.2.	Add Invoice	43
6.3.	Add Bidding	44
6.4.	Request for Quotations (RFQ)	45
6.5.	Vendor Selection	46
6.6.	Evaluation Bid	47
6.7.	Performance Analysis	48
7.	Domain Model	49
8.	Component Diagram	50
9.	Package Diagram	51
10.	Data Flow Diagram	52
10.1.	DFD (Level 0)	52
10.2.	DFD (Level 1)	53
10.3.	DFD (Level 2)	54
11.	Deployment Diagram	55
12.	ER Diagram	56
13.	Data Dictionary	57

Revision History:
Name 	Date	Reason For Changes	Version
Muneeb, Ahsan, Haseeb	29/10/2025	Initial draft of the SRS for ProcureSense AI	1.0
			

 
List of tables
Table 1. Problem Statement	2
Table 2. Supervisor Team	6
Table 3: Development Team	7
Table 4: CFOs / Finance Managers	8
Table 5: Vendors / Suppliers	8
Table 6: Administrators	9
Table 7: Stakeholder Summary	10
Table 8: Register/Login	19
Table 9: Vendor Profiles	20
Table 10: Request for Quotation	21
Table 11: Bid Submitting	22
Table 12: Approve and Bid Comparing	23
Table 13: Purchase Order	24
Table 14: Invoice Matching	25
Table 15:Spend Analysis	26
Table 16: Vendor Risk Prediction	27
Table 17: Contracts Management	28
Table 18: Reports and Dashboards	29
Table 19: AI Chatbot	30
Table 20: High Level Cases	31

 
List of figures
Figure 1. Use Case Diagram	18
Figure 2: Register/Login	33
Figure 3: Generate Report	34
Figure 4: Spend Analysis	35
Figure 5: Compare Bid 	36
Figure 6: Vendor Selection …………………………………………………………. 37
Figure 7: Purchase Order …………………………………………………………... 38 
Figure 8: Invoice/bid Upload ………………………………………………………. 39
Figure 9: Email verification ………………………………………………………... 40
Figure 10: Add/Edit/Delete Vendor ………………………………………………... 41
Figure 11: Add Vendor ……………………………………………………………... 42
Figure 12: Add Invoice …………………………………………………………….. 43
Figure 13: Add Bidding ……………………………………………………………. 44
Figure 14: Request for Quotation ………………………………………………….. 45
Figure 15: Vendor Selection ……………………………………………………….. 46
Figure 16: Domain Model …………………………………………………………. 49
Figure 17: Component Diagram …………………………………………………… 50
Figure 18: Package Diagram ………………………………………………………. 51
Figure 19: DFD (Level 0) ………………………………………………………….. 52
Figure 20: DFD (Level 1) ………………………………………………………….. 53
Figure 21: DFD (Level 2) ………………………………………………………….. 54
Figure 22: Deployment Diagram …………………………………………………... 55 
Figure 23: ER Diagram …………………………………………………………….. 56
 
1.	Introduction
Procure Sense AI is a multi-tenant SaaS platform that modernizes procurement by integrating vendor management, bidding, purchase order approvals, invoice matching, and ERP integration. Powered by AI, it delivers spend analysis, risk prediction, and cost-saving recommendations. Unlike traditional ERP systems, Procure Sense AI ensures transparency, compliance, and efficiency through predictive analytics and intelligent automation.
The system transforms conventional procurement into a fully data-driven and intelligent workflow. By leveraging machine learning models, Procure Sense AI automatically evaluates vendor performance, detects anomalies in spending, and forecasts potential risks before they occur. It simplifies complex procurement operations through automated approvals, real-time dashboards, and ERP synchronization. The platform also empowers managers with actionable insights, ensuring accountability, optimized purchasing decisions, and measurable financial savings. Designed for both SMEs and large enterprises, Procure Sense AI bridges the gap between transactional systems and strategic procurement intelligence delivering speed, precision, and trust in every purchase cycle. 
2.	Vision Document
2.1.	Problem Statement
In this section, we will discuss the problem statement, business opportunity, objectives, cope, constraints, and stakeholder and user descriptions of our project.
Table 1. Problem Statement
Category	Description
Core Problem	•	Difficulty in identifying reliable vendors
•	No predictive vendor risk scoring or delay forecasting
•	Lack of spend visibility (overpricing, hidden costs)
•	ERP is transactional, not analytical
Secondary Issues	•	Bidding is often biased or manual
•	Invoice mismatches cause approval delays
•	Limited automation in compliance tracking
Effects	•	Wrong vendor choice → poor quality & late deliveries
•	Higher procurement costs (15–20% overspend)
•	Slow approvals and bottlenecks
•	Poor transparency for procurement teams
Impact	•	Increased operational cost (15–20% higher spend)
•	Reduced transparency and trust in procurement
•	Loss of revenue due to delayed deliveries
•	Risk of regulatory non-compliance and penalties
Proposed Solution	•	AI-powered SaaS platform with vendor risk scoring, spend insights, and invoice matching
•	Automated PO workflows and bidding system
•	Fraud and anomaly detection using ML models
•	Dashboards and audit-ready compliance reports

2.2.	Business Opportunity
Procurement teams face constant challenges in selecting the right vendors, managing risks, and reducing costs. Existing ERP solutions like SAP Ariba or Coupa are too expensive and complex for SMEs, while simpler ERPs like Odoo focus only on transaction recording without offering intelligent insights.
The business opportunity lies in providing a lightweight, AI-powered SaaS   platform that helps procurement teams:
•	Identify and select the best vendors through risk scoring and performance analysis.
•	Save up to 15–20% of costs by detecting overpriced purchases and duplicate invoices.
•	Improve compliance, transparency, and fraud detection.
•	Enable SMEs to access enterprise-grade procurement intelligence at an affordable cost.
2.3.	Objectives
Following are the objectives of ProcureSense AI.
•	Build a secure, multi-tenant SaaS procurement platform:
Design and implement a cloud-based system that supports multiple organizations (tenants) under one unified platform while maintaining strict data isolation and role-based access control. The platform should ensure data confidentiality, integrity, and availability for all users.
•	Provide AI-powered Spend Insights:
Leverage machine learning algorithms to analyze historical purchase orders, invoices, and pricing data to identify outliers, detect cost anomalies, and recommend potential savings opportunities. These insights will help organizations reduce unnecessary expenses and improve overall spend efficiency.
•	Implement Vendor Risk Scoring and Delay Prediction models:
Develop predictive models to assess vendor performance, reliability, and compliance risk based on historical trends, delivery records, and contract behavior. The system will proactively forecast possible delays or high-risk vendors, allowing companies to take corrective action before issues occur.
•	Integrate seamlessly with Odoo ERP for real-time data synchronization:
Enable secure and efficient integration with Odoo ERP to synchronize purchase orders, invoices, and inventory information. This integration will ensure data consistency across systems, eliminate manual duplication, and streamline the overall procurement workflow.
•	Deliver exportable analytical reports and dynamic dashboards:
Provide visually rich, interactive dashboards and downloadable reports (PDF and Excel formats) that summarize spending trends, vendor performance, and procurement KPIs. These reports will support managerial review and strategic planning.
2.4.	Scope
The scope of Procure Sense AI is to develop a multi-tenant SaaS platform with procurement optimization and vendor analysis as its primary focus, while also including bidding and invoice matching as secondary features.
•	Vendor management and compliance tracking.
•	Purchase order (PO) workflows with multi-level approvals.
•	AI-powered spend insights and anomaly detection.
•	Vendor risk scoring and delay prediction.
•	Reports and dashboards with audit-ready logs.
•	Secondary support for bidding and invoice matching.
2.5.	Constraints
1.	Access to real procurement data is limited, so the project will rely on sample ERP (Odoo) data and synthetic datasets for AI training.

2.	Being a multi-tenant SaaS, the platform must ensure strict data privacy and tenant separation for different organizations.

3.	The team must balance web development and AI model training within the available skills.
4.	Integration with ERP systems (like Odoo) may face API limitations and compatibility challenges that need to be managed.

5.	System performance must be optimized to handle multiple concurrent users without compromising response time.

2.6.	Stakeholder and User Descriptions
2.6.1.	Market Demographics
The system is aimed at business organizations (SMEs and Enterprises) that want to optimize their procurement workflows and vendor analysis. Within these organizations, procurement teams, finance managers, and vendors form the primary market, while developers and administrators ensure the system’s smooth functioning.
2.6.2.	User Environment
All users will interact with the system through a web-based SaaS platform. Internal users (procurement teams, CFOs, and admins) will work on dashboards for approvals, spend analysis, and vendor management. Vendors (external users) will use a simple portal for bidding & compliance uploads. Developers and system administrators will work on the backend, managing code, APIs, data models, and integrations. The entire solution will run on a multi-tenant cloud environment with isolated tenant data.






2.6.3.	Stakeholder Profiles
2.6.3.1.	Supervisor Team
Table 2. Supervisor Team
Representative	Supervisor: Mr. Haseeb Arhsad
Co-Supervisor: Umer Iqbal 
Description	They are involved in supervising activities for the development process.
Type	They are technical stakeholders. They have expertise in the project domain.
Responsibilities	1.	Give directions to the development team.
2.	Ensure that the system will be completed in a given time.
3.	Ensures that the characteristics of the product will be in demand.
4.	Keep track of the task's development.
5.	Highlight the development team's stake.
6.	Ensure the project follows the documents generated during the design phase.
Ensure that the working product is delivered correctly.
Success criteria	The completion of features which are being committed by the development team at the start of the project.
Involvement	1.	Requirement reviewer
2.	Senior managers senior managers
3.	Review project progress
Comments/issues	None

2.6.3.2.	Development Team
Table 3: Development Team
Representatives	Muneeb Arif 	Ahsan Saeed 	Abdul Haseeb
Type	Internal	Internal	Internal
Responsibilities	Muneeb: 
Full-stack development (frontend + backend) and AI API integration.	Ahsan: Machine learning model development and backend integration.	Haseeb: 
Frontend design UI components and project documentation.
Success Criteria	User-friendly and intuitive design	Efficient data handling and API responses	App functionality and performance
Involvement	High	High	Medium
Comments/Issues	None	None	None








2.6.3.3.	End Users
Table 4: CFOs / Finance Managers
Representative	CFOs / Finance Managers
Description	Senior decision-makers focusing on budget approvals, risk monitoring, and compliance.
Type	Internal End User
Responsibilities	•	Approve purchase orders and procurement budgets.
•	Monitor risk dashboards and spend reports.
•	Ensure compliance with company financial policies.
Success criteria	Timely approvals, transparent financial reporting, and better control of procurement costs.

Table 5: Vendors / Suppliers 
Representative	Vendors / Suppliers
Description	External entities providing goods and services to the organization.
Type	Internal End User
Responsibilities	•	Submit bids during procurement cycles.
•	 Upload invoices and compliance documents.
•	 Respond to purchase orders.
Success criteria	Faster bid evaluation, quicker invoice approvals, and strong vendor relationships.





Table 6: Administrators
Representative	Administrators
Description	Internal system managers who oversee the platform’s setup, user access, and integrations.
Type	Internal End User
Responsibilities	•	Configure tenants and user roles.
•	Manage ERP integrations (e.g., Odoo).
•	Ensure security and data privacy across tenants.
Success criteria	Smooth system operations, secure data management, and uninterrupted integrations.

 
2.6.4.	Stakeholder Summary
Table 7: Stakeholder Summary
Stakeholders	Description	Responsibilities
Procurement Teams	Internal users who handle vendor relations and purchasing.	Manage vendors, create and approve POs, monitor spend and risks.
CFOs / Finance Managers	Senior finance officers approving budgets and monitoring compliance.	Approve budgets, review spend dashboards, oversee financial and compliance risks.
Vendors / Suppliers	External parties providing goods and services.	Submit bids, upload invoices and compliance documents, respond to POs.
Administrators	Internal users managing system setup and operations.	Configure tenants, manage users, roles, and ERP integrations.
Developers	Technical stakeholders responsible for system development.
	Build and maintain the SaaS platform, train AI models, or handle integrations.
Supervisors / Panel	Academic reviewers and evaluators.
	Review progress, provide feedback, 
and evaluate.
3.	Software Requirements Specification
3.1.	 System Features
	ProcureSense AI offers a range of essential features, including:
•	Vendor Management: Enables organizations to go onboard, categorize, and monitor vendor profiles, ensuring efficient tracking of performance and document validity.
•	Vendor Portal: Provides vendors with a dedicated interface to update information, submit bids, and upload invoices or compliance documents.
•	Bidding and RFQ Management: Allows procurement managers to create RFQs, invite vendors, and evaluate bids automatically based on cost and performance.
•	Contract Management: Facilitates creation, upload, and tracking of contracts with automated expiry reminders and clause identification for compliance.
•	Purchase Order (PO) Workflow: Enables creation, approval, and tracking of purchase orders through multi-level workflows, ensuring accountability and transparency.
•	Invoice Management and Matching: Supports 2-way and 3-way matching of invoices with corresponding POs and receipts to prevent duplicate or fraudulent payments.
•	Spend Insights and Analytics (AI): Provides AI-driven analysis of procurement data to detect overpriced purchases, anomalies, and potential cost-saving opportunities.
•	Vendor Risk Scoring (AI): Evaluates vendor reliability and compliance using machine learning models, generating risk categories and alerts for high-risk vendors.
•	Delay Prediction (AI): Predicts potential delivery delays using past vendor and order data, enabling proactive decision-making.
•	Notifications and Alerts: Sends automated alerts for PO approvals, contract expirations, vendor risks, and pending actions.
•	Reports and Dashboards: Provides interactive dashboards and exportable reports summarizing spending, vendor ratings, and procurement KPIs.
•	ERP Integration: Ensures seamless data synchronization with Odoo ERP for purchase orders, invoices, and vendor information.
•	User Roles and Permissions: Implements multi-tenant RBAC to assign user roles and manage access rights within each organization securely.
•	Audit and Activity Tracking: Records all user actions such as approvals, edits, and uploads, ensuring system accountability and transparency.
•	Data Visualization: Converts procurement data into visual graphs and charts, helping managers interpret trends and performance metrics effectively.
3.2.	Functional Requirements
3.2.1.	Authentication and Multi-Tenant Management
•	The system shall support secure registration and login for multiple organizations (tenants).
•	It should allow tenant-level administrators to manage users within their company.
•	It shall ensure strict data isolation between tenants to maintain privacy and security.
•	It shall implement role-based access control (RBAC) for Admins, Managers, and Vendors.
3.2.2.	Vendor Management
•	The system shall allow organizations to add, edit, and remove vendor profiles.
•	It shall store vendor details such as contact information, tax data, and certifications.
•	The system shall send reminders for expired documents and update performance scores.
3.2.3.	Vendor Portal
•	Vendors shall have a dedicated login to manage their information and documents.
•	Vendors shall be able to view purchase orders and respond to RFQs.
•	The system shall show vendors their order history and invoice status.
3.2.4.	Bidding and RFQ Management
•	Managers shall be able to create and publish Requests for Quotation (RFQs).
•	Vendors shall submit bids before the given deadlines.
•	The system shall automatically evaluate bids based on cost, delivery time, and vendor history.
•	It shall generate comparative bid reports for decision-makers.
3.2.5.	Contract Management
•	The system shall allow users to upload and track vendor contracts.
•	It shall provide automated expiry notifications and version tracking.
•	AI shall highlight key terms such as payment clauses and penalty conditions.
3.2.6.	Purchase Order (PO) Workflow
•	Users shall be able to create purchase orders linked to approved vendors and contracts.
•	The system shall support multi-level approval before final PO issuance.
•	Approved POs shall automatically synchronize with the integrated ERP system.
3.2.7.	Invoice Management and Matching
•	The system shall perform 2-way and 3-way, matching invoices with POs and receipts.
•	It shall flag mismatched or duplicate invoices for review.
•	Vendors shall upload invoices in PDF or image format for processing.
3.2.8.	Spend Insights and Analytics (AI)
•	The system should analyze historical data to detect overpriced items or anomalies.
•	It shall classify expenses by vendor, category, and department.
•	It should generate insights for potential cost savings and display them on dashboards.
3.2.9.	Vendor Risk Scoring (AI)
•	The system shall calculate vendor risk scores using delivery and compliance history.
•	It shall classify vendors into Low, Medium, and High-risk categories.
•	Alerts shall be generated for high-risk or underperforming vendors.
3.2.10.	Delay Prediction (AI)
•	The system shall use machine learning to predict possible order delays.
•	It should provide probability-based predictions for each active purchase order.
•	Delay alerts shall be displayed on dashboards for timely action.
3.2.11.	Notifications and Alerts
•	The system shall send alerts for PO approvals, vendor risks, and contract expirations.
•	Vendors shall receive notifications for new RFQs or PO updates.
•	Users shall be able to customize notification preferences.
3.2.12.	Reports and Dashboards
•	The system shall generate analytical dashboards summarizing procurement KPIs.
•	Reports shall be exportable in PDF and Excel formats.
•	The system shall support scheduling of automated weekly or monthly reports.

3.2.13.	ERP Integration
•	The system shall connect with Odoo ERP via secure APIs.
•	It shall push approved POs, invoices, and vendor data to Odoo automatically.
•	It shall fetch supplier and inventory details to maintain real-time synchronization.
3.2.14.	User Roles and Access Permissions
•	Admins should define user roles and assign permissions within each tenant.
•	The system shall restrict sensitive operations to authorized users only.
•	Vendors shall only access their own transactions and records.
3.2.15.	Audit and Activity Tracking
•	The system shall record user activities such as PO creation, approvals, and edits.
•	It should maintain activity history and accountability.
•	Authorized users shall review audit logs to verify transactions and usage.
3.2.16.	Data Visualization
•	The system shall display procurement metrics through charts and graphs.
•	It shall visualize trends for spending, risk levels, and vendor performance.
•	Visuals shall be exportable for management presentations.
3.2.17.	AI Chatbot Interaction
•	The system allows users to interact with an AI Chatbot to ask questions related to website pages and functionalities.
•	It should provide predefined, context specific responses to queries.
•	If a query is not recognized, the chatbot shall suggest related topics or display a helpful default message.
 Example: For the query “How can I register as a vendor?”, the chatbot responds with registration steps and a link to the registration page.
3.3.	Non-Functional Requirements
3.3.1.	 User-Friendly Interface
The system must feature an intuitive, responsive, and visually appealing interface to ensure ease of use for procurement managers, vendors, and administrators. It should provide clear navigation, helpful tooltips, and a consistent design across all modules.
3.3.2.	Security and Access Control
The system must implement robust data protection measures such as encryption, secure authentication (JWT), and role-based access control.
It shall ensure that confidential procurement data remains protected from unauthorized access or breaches.
3.3.3.	Performance
The system must deliver fast and reliable performance under both normal and peak loads.
Key operations such as purchase order approvals, data synchronization, and report generation should be executed efficiently within acceptable response times.
3.3.4.	Reliability and Availability
The system must ensure high availability for critical procurement operations with minimal downtime.
It should include mechanisms for fault tolerance and quick recovery to maintain operational continuity.
3.3.5.	Scalability 
The platform should support multiple tenants and an increasing number of users, transactions, and data without performance degradation.
Its architecture must be designed to scale horizontally as organizational demand grows.
3.3.6.	 Maintainability 
The software must be modular and well-documented, enabling developers to implement updates, patches, and new features with minimal effort.
Code reusability and proper version control should be maintained for efficient system maintenance.
3.3.7.	Data Integrity
The system must preserve data accuracy and consistency across all interconnected modules such as vendors, purchase orders, and spend analysis.
Any data updates should be reflected system-wide to ensure reliability of insights and reports.
3.3.8.	Compatibility
The application must run smoothly across major browsers (Chrome, Firefox, Edge) and devices (desktop, tablet, mobile).
It should maintain consistent functionality and responsive design across different environments.
4.	Use Case Models
4.1.	Use Case Diagram

 
Figure 1. Use Case Diagram



4.2.	Expanded Use Cases 
4.2.1.	Register / Login 
ID	UC-01
Use Case	Register / Login
Scope: 	ProcureSense AI System
Primary Actor	Admin, Procurement Officer, Vendor
Stakeholders And Interests:	Admin: Wants secure access control and user management.
Procurement Officer: Needs easy access to procurement tools.
Vendor: Wants seamless login to submit bids and view POs.
Organization: Needs security, proper role separation, and audit tracking.
Pre-condition	•	The user must have network connectivity.
•	For login, the user must already have an account.
Post-condition	•	The user is authenticated.
•	The user is redirected to their respective dashboard based on role.
Main Success Scenario	1. The user selects Register or Login. 
2. The system displays the required input fields. 
3. The user enters valid credentials (email, password). 
4. The system validates credentials and user role. 
5. If valid, the user is redirected to their dashboard.
Alternate Flow	4.2.1(a) If invalid credentials → Displays error prompt.
4.2.1(b)If unverified email → System sends a verification link.

Table 8: Register/Login
4.2.2.	Manage Vendor Profiles
Table 9: Vendor Profiles
ID	UC-02
Use Case	Manage Vendor Profiles
Scope	ProcureSense AI System
Primary Actor	Procurement Officer, Admin
Stakeholders and Interests	Procurement Officer: Wants to maintain accurate and up-to-date vendor information.

Admin: Ensures vendor data integrity, compliance, and security.

Organization: Needs accurate vendor records for procurement decision-making and audit purposes.


Pre-condition	•	The user must be logged in
•	With managerial or administrative privileges.
Post-condition	•	Vendor information is stored
•	Updated, or deleted in the vendor database.
Main Success Scenario	1. The user navigates to Vendor Management. 
2. The system displays all existing vendor profiles. 
3. The user selects Add, Edit, or Remove. 
4. The system validates input details and updates the database. 
5. Confirmation message displayed.
Alternate Flow	4.2.2(a) If missing mandatory fields → System prompts user to complete them.
4.2.2(b) If duplicate vendor detected → System displays a warning.

4.2.3.	 Create Request for Quotation (RFQ)
Table 10: Request for Quotation
ID	UC-03
Use Case	Create Request for Quotation (RFQ)
Scope	ProcureSense AI System
Primary Actor	Procurement Officer
Stakeholders and Interests	Procurement Officer: Wants to create and send RFQs efficiently.
Vendor: Receives RFQs to submit competitive bids.
Organization: Ensures proper procurement process and vendor engagement.

Pre-condition	•	User is logged in as a Procurement Officer
•	Approved vendors exist in the system
Post-condition	•	RFQ is created, 
•	Stored, and distributed to selected vendors.
Main Success Scenario	1. The user selects Create RFQ.
2. The system displays an RFQ creation form. 
3. The user enters RFQ details and selects vendors. 
4. The system validates and stores the RFQ. 
5. The system notifies vendors about the new RFQ.
Alternate Flow	4.2.3(a) If missing RFQ details → System prompts the user to fill in mandatory fields.
 4.2.3(b) If invalid vendor selection → System displays an error.



4.2.4.	 Submit Bid
Table 11: Bid Submitting
ID	UC-04
Use Case	Submit Bid
Scope	ProcureSense AI System
Primary Actor	Vendor
Stakeholders and Interests	Vendor: Wants to submit bids easily and receive confirmation.
Procurement Officer: Needs accurate and timely bids for evaluation.
Organization: Ensures fair and transparent procurement process.
Pre-condition	Vendor must be registered and the RFQ must be open for submission.
Post-condition	The bid is saved in the system and available for evaluation by the Procurement Officer.
Main Success Scenario	1. Vendor selects an RFQ. 
2. System displays bid submission form. 
3. Vendor enters bid amount, delivery time, and comments. 
4. System validates input and stores the bid. 
5. Confirmation is sent to the vendor.
Alternate Flow	4.2.4(a) If submission after deadline → System rejects the bid. 
4.2.4(b) If missing mandatory fields → System prompts the vendor to fill required details.


4.2.5.	 Approve and Compare Bids
Table 12: Approve and Bid Comparing
ID	UC-05
Use Case	Approve and Compare Bids
Primary Actor	Procurement Officer
Stakeholders and Interests	Procurement Officer: Wants accurate, AI-assisted bid comparison to ensure fair selection.
Vendors: Expect unbiased evaluation based on their submitted bids.
Organization: Seeks cost-effective and reliable vendor selection.
AI System: Must provide transparent and accurate scoring results.
Pre-condition	Valid bids must be submitted by registered vendors
Post-condition	The system generates a ranked bid report and the officer approves the selected bid.
Main Success Scenario	1. Officer selects Evaluate Bids. 
2. System retrieves all bids for the RFQ. 
3. AI Engine analyzes and scores each bid. 
4. System displays ranked comparison. 
5. Officer approves the most suitable bid.
Alternate Flow	4.2.5(a) If AI unable to process incomplete bids → System flags them for manual review.




4.2.6.	 Create Purchase Order (PO)
Table 13: Purchase Order
ID	UC-06
Use Case	Create Purchase Order (PO)
Primary Actor	Procurement Officer
Stakeholders and Interests	Procurement Officer: Wants a quick, accurate, and traceable PO creation process.
Vendor: Expects timely notification and clear order details.
Organization: Requires accurate purchase documentation and ERP synchronization.
ERP System: Must receive updated PO data for inventory and payment tracking.
Pre-condition	The bid must be approved, and vendor details should be verified.
Post-condition	A new PO is created and synced with ERP.
Main Success Scenario	1. Officer selects Create PO.
2. System fetches approved bid and vendor info. 
3. Officer reviews details and confirms. 
4. System generates PO and syncs with ERP. 
5. Vendor is notified.
Alternate Flow	4.2.6(a) If ERP connection error → System queues the PO for later sync.
4.2.6(b) If missing vendor or bid data → System prompts the officer to verify details.


4.2.7.	 Upload and Match Invoice
Table 14: Invoice Matching
ID	UC-07
Use Case	Upload and Match Invoice
Primary Actor	Vendor, Procurement Officer
Stakeholders And Interests:	Vendor: Wants timely validation and payment for submitted invoices.
Procurement Officer: Needs accurate matching of invoices with POs and receipts.
Organization: Requires automated verification to prevent errors or fraud.
Pre-condition	PO must exist and goods must have been received.
Post-condition	Invoice is validated and ready for payment processing.
Main Success Scenario	1. Vendor uploads invoice file (PDF/Image). 
2. System extracts key data. 
3. AI performs matching with PO and receipts. 
4. If matched, invoice is approved for payment.
Alternate Flow	4.2.7(a) If discrepancy found → System flags the invoice for review.
4.2.7(b) If missing PO or receipt → System prompts the vendor to recheck submission.



4.2.8.	 Perform Spend Analysis (AI)
Table 15:Spend Analysis
ID	UC-08
Use Case	Perform Spend Analysis
Primary Actor	Procurement Officer, Admin
Stakeholders and Interests	Procurement Officer: Wants to identify cost-saving opportunities and detect unusual spending.
Admin: Ensures analytics are accurate, secure, and accessible.
Organization: Aims to optimize procurement efficiency and reduce unnecessary expenses.
Pre-condition	Transactional data (Purchase Orders and invoices) must exist in the system.
Post-condition	The system generates visual spend reports and insights.
Main Success Scenario	1. User requests spend analysis. 
2. AI processes historical purchase data. 
3. System categorizes expenses and detects patterns. 
4. Results displayed as visual charts.
Alternate Flow	4.2.8(a) If no recent data → System displays the message “Insufficient data.”




4.2.9.	 Predict Vendor Risk
Table 16: Vendor Risk Prediction
ID	UC-09
Use Case	Predict Vendor Risk
Primary Actor	Procurement Officer
Stakeholders and Interests	Procurement Officer: Wants to identify and mitigate risks by assessing vendor reliability.
Admin: Ensures AI model accuracy and proper data handling.
Organization: Seeks to prevent procurement disruptions and maintain compliance.
Pre-condition	Vendor performance data must exist in the system.	
Post-condition	The system generates a vendor risk score and categorizes it as Low, Medium, or High.
Main Success Scenario	1. Officer selects Vendor Risk Analysis. 
2. AI fetches vendor data. 
3. AI calculates risk score. 
4. System displays vendor risk level.
Alternate Flow	4.2.9(a) If missing vendor data → System prompts the officer for manual entry.
4.2.9(b) If AI processing error → System logs the issue and notifies admin for retraining or recalibration.



4.2.10.	 Manage Contracts
Table 17: Contracts Management
ID	UC-10
Use Case	Manage Contracts
Primary Actor	Procurement Officer
Stakeholders and Interests	Procurement Officer: Wants efficient contract tracking, renewal alerts, and easy access to key terms.
Admin: Ensures secure contract storage and version control.
Organization: Needs proper contract management to ensure compliance and avoid lapses.
Pre-condition	Vendor must exist and contract file must be available.
Post-condition	Contract is securely stored, tracked, and monitored for expiry or renewal.
Main Success Scenario	1. Officer uploads contract. 
2. System verifies document validity. 
3. AI extracts key clauses. 
4. Expiry alert scheduled.
Alternate Flow	4.2.10(a) If invalid document format → System prompts user to re-upload.
4.2.10(b) If duplicate contract detected → System alerts and requests confirmation for overwrite or creation of a new version.




4.2.11.	 Generate Reports and Dashboards
Table 18: Reports and Dashboards
ID	UC-11
Use Case	Generate Reports and Dashboards
Primary Actor	Admin, Procurement Officer
Stakeholders and Interests	Procurement Officer: Needs insightful performance and spend reports for informed decision-making.
Admin: Ensures reports are accurate, accessible, and system resources are optimized.
Organization: Aims to track KPIs, identify trends, and support data-driven procurement strategies.
Pre-condition	Relevant data must exist and be updated in the system database.
Post-condition	The report or dashboard is successfully generated and available for viewing or export.
Main Success Scenario	1. User selects report type. 
2. System gathers data. 
3. System generates summary and visualizations. 
4. Report displayed and available for export.
Alternate Flow	4.2.11(a) If data missing → System notifies Report unavailable.
4.2.11(b) If export failure → System retries report generation or alerts admin.




4.2.12.	 AI Chatbot Interaction
Table 19: AI Chatbot
ID	UC-12
Use Case	AI Chatbot Interaction
Primary Actor	User, Admin, Procurement Officer
Stakeholders and Interests	User: Wants quick answers to common questions on each page without manual searching.
Admin: Ensures chatbot responses remain accurate and up to date with the website’s content.
Organization: Aims to improve user experience and reduce support workload through automated assistance.
Pre-condition	The AI Chatbot must be active and integrated with predefined Q&A content for all website pages.
Post-condition	The user receives a relevant predefined answer or suggestion from the chatbot.
Main Success Scenario	1. User opens the chatbot on any webpage.
2. User types a question related to the current page.
3. Chatbot matches the question with predefined responses.
4. Chatbot displays the corresponding answer or helpful suggestion.
Alternate Flow	4.2.12(a) If no predefined answer found → Chatbot suggests related topics or directs the user to the help section.
4.2.12(b) If system error occurs → Chatbot fails to load and displays a retry message.


4.3.	High Level Use Cases
Table 20: High Level Cases
Use Case ID	Use Case Name	Description
UC-01	User Registration & Authentication	Allows Admins, Procurement Officers, and Vendors to securely register and log in to the ProcureSense AI platform using multi-tenant authentication. Includes OTP/email verification and role-based access control.
UC-02	Vendor Management	Enables Admins and Procurement Officers to add, edit, or remove vendor profiles, monitor certifications, and track performance metrics within the system.
UC-03	Bidding & RFQ Management	Allows Procurement Officers to create and publish Requests for Quotation (RFQs), and Vendors to submit bids, which are then automatically compared by the AI engine.
UC-04	Purchase Order (PO) Workflow	Manages the process of creating, approving, and synchronizing purchase orders with the ERP system after successful bid selection.
UC-05	Invoice Upload & Matching	Vendors upload invoices, and the system automatically performs 2-way or 3-way matching with purchase orders and receipts to detect mismatches or duplicates.
UC-06	Contract Management	Allows Procurement Officers to upload, view, and manage contracts. AI extracts key clauses and sets expiry alerts to ensure compliance.
UC-07	Spend Analysis (AI)	The AI engine analyzes procurement data to detect anomalies, track spending trends, and identify cost-saving opportunities.
UC-08	Vendor Risk Scoring & Delay Prediction (AI)	Calculates vendor risk scores based on delivery performance, compliance, and reliability. Predicts potential order delays using historical data.
UC-09	ERP System Integration	Synchronizes data such as purchase orders, invoices, and vendor information with Odoo ERP to maintain real-time consistency.
UC-10	Reports & Dashboards	Generates interactive dashboards and downloadable reports (PDF/Excel) showing procurement KPIs, vendor ratings, and risk summaries.
UC-11	AI Copilot Query Interface	Provides a natural language interface allowing users to query procurement data and receive text or visual-based insights using the AI Copilot.
UC-12	Audit & Activity Tracking	Records all significant user actions (approvals, edits, uploads) to maintain accountability and transparency.
UC-13	User Roles & Access Control	Allows Admins to define user roles and access permissions for different organizational levels within each tenant.
UC-14	Data Visualization & Analytics	Displays procurement metrics and performance indicators using graphs and charts for easier trend interpretation.


5.	Activity Diagrams 
In this section, the activity diagrams of the system are explained.
5.1.	Register/Login

  
Figure 2: Register/Login
5.2.	Generate Report
  Figure 3: Generate Report
5.3.	Spend Analysis
 
Figure 4: Spend Analysis
5.4.	Compare Bid
 
Figure 5: Compare Bid
5.5.	Vendor Selection
 
		Figure 5.5: Vendor Selection


5.6.	Purchase Order
 
	           Figure 5.6: Purchase Order
5.7.	Invoice/bid Upload
 
	      Figure 5.7: Invoice/bid Upload
5.8.	Email verification
 
	         Figure 5.8: Email verification
5.9.	Add/Edit/Delete Vendor
 
			Figure 5.9: Add/Edit/Delete Vendor
6.	SSD Diagrams 
In this section, the system sequence diagrams of the system are explained.
6.1.	Add Vendor

 
			Figure 6.1: Add Vendor



6.2.	Add Invoice

 
			      Figure 6.2: Add Invoice









6.3.	Add Bidding

 
			          Figure 6.3: Add Bidding











6.4.	Request for Quotations (RFQ)

 
			  Figure 6.4: Request for Quotations (RFQ)





6.5.	Vendor Selection

 
			           Figure 6.5: Vendor Selection








6.6.	Evaluation Bid

 
			        Figure 6.6: Evaluation Bid














6.7.	Performance Analysis

 
			       Figure 6.7: Performance Analysis














7.	Domain Model
In this section, the domain model diagram of the system is explained.

 
	
			Figure 7.1: Domain Model Diagram








8.	Component Diagram
 
			  Figure 8.1: Component Diagram






9.	Package Diagram
 

			 Figure 9.1: Package Diagram










10.	Data Flow Diagram
10.1.	DFD (Level 0)

 

			        Figure 10.1: DFD (Level 0)












10.2.	DFD (Level 1)

 

			Figure 10.2: DFD (Level 1)













10.3.	DFD (Level 2)
  
			Figure 10.3: DFD (Level 2)
11.	Deployment Diagram

 

			Figure 11.1: Deployment Diagram






12.	ER Diagram
 

			    Figure 12.1: ER Diagram



 
13.	 Data Dictionary
Term	Definition and Information	Format / Type	Validation Rules	Aliases
User	A registered person using the system, either as Vendor, Procurement Officer, or Admin.	Object {userID:int, name:string, email:string, password:string, role:enum}	Email must be unique; password encrypted before storage.	Account
Vendor	A registered supplier who submits bids and invoices for procurement opportunities.	Inherits from User {vendorID:int, companyName:string, category:string, rating:float}	Vendor must be verified; rating between 0–5.	Supplier
Procurement Officer	An authorized employee managing RFQs, bids, and purchase orders.	Inherits from User {department:string, designation:string}	Must have verified credentials; can approve bids and POs.	Staff
Admin	System administrator managing access control, users, and system configurations.	Object {adminID:int, privileges:string}	Limited to authorized personnel; full system privileges.	Moderator
RFQ (Request for Quotation)	Official document requesting vendors to submit price bids for specific goods/services.	Object {rfqID:int, title:string, description:string, issueDate:date, dueDate:date, status:enum}	Due date ≥ issue date; status ∈ {Open, Closed, Awarded}.	Document
Bid	Proposal submitted by a vendor in response to an RFQ.	Object {bidID:int, rfqID:int, vendorID:int, amount:decimal, deliveryTime:int, comments:string, status:enum}	RFQ must be open; amount > 0; linked vendor must be verified.	Submission
Purchase Order (PO)	Official order generated after bid approval, linked to vendor and RFQ.	Object {poID:int, rfqID:int, vendorID:int, issueDate:date, totalAmount:decimal, status:enum}	Must reference approved bid; synced with ERP.	Transaction
Invoice	Bill uploaded by vendor for delivered goods/services.	Object {invoiceID:int, poID:int, filePath:string, amount:decimal, status:enum}	PO must exist; file format must be PDF or image.	Payment Record
Payment	Record of financial settlement made for approved invoices.	Object {paymentID:int, invoiceID:int, amount:decimal, method:string, date:date, status:enum}	Amount > 0; linked invoice must be approved.	Transaction
Contract	Agreement between the organization and vendor with version tracking and expiry alerts.	Object {contractID:int, vendorID:int, fileName:string, startDate:date, endDate:date, status:enum}	Expiry alerts auto-generated; file format must be valid.	Legal Document
Spend Analysis	AI-based module analyzing procurement data for cost-saving insights and anomalies.	Object {analysisID:int, period:string, totalSpend:decimal, anomalies:int}	Requires at least one PO and invoice entry.	Analytics
Vendor Risk Report	AI-evaluated risk profile for vendors based on historical performance.	Object {riskID:int, vendorID:int, riskScore:int, riskLevel:string, generatedAt:datetime}	Score between 0–100; level ∈ {Low, Medium, High}.	Risk Evaluation
Report & Dashboard	Visual summary of procurement, spending, and performance data.	Object {reportID:int, reportType:string, generatedAt:datetime, format:string}	Data must exist in the database; export formats ∈ {PDF, Excel}.	Analytics
AI Chatbot	Integrated chatbot which provides predefined answers to user queries across the website.	Object {botID:int, name:string, intent:string, response:string}	Responses are predefined; no access to confidential data.	Assistant
