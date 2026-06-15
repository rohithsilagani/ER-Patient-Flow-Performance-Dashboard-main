<div align="center">

# 🏥 ER Patient Flow & Performance Dashboard  
### 📊 Power BI | Healthcare Analytics Project

*A complete analytical view of Emergency Room operations, patient flow, and performance metrics.*

</div>

---

## 🌟 Project Summary
This project presents an **Emergency Room (ER) Patient Flow & Performance Dashboard** built using **Power BI**.  
The dashboard helps hospital administrators and analysts monitor **patient inflow, wait times, admissions, demographics, and service efficiency** to improve operational decision-making and patient experience.

---

## 🎯 Business Goals
✔ Reduce patient wait times  
✔ Identify peak ER congestion hours  
✔ Improve admission decision efficiency  
✔ Monitor patient satisfaction  
✔ Optimize department resource allocation  

---

## 🧰 Tech Stack
| Tool | Purpose |
|-----|--------|
| **Power BI** | Data visualization & reporting |
| **DAX** | KPI calculations & measures |
| **Power Query** | Data cleaning & transformation |
| **Excel / CSV** | Data source |
| **Data Modeling** | Relationships & performance |

---

## 📊 Key KPIs Overview
| Metric | Value |
|------|------|
| 🧑‍⚕️ Total Patients | **9,216** |
| ⏱️ Avg. Wait Time | **35.26 mins** |
| ⭐ Avg. Patient Rating | **4.99 / 10** |
| 🏥 Admission Rate | ~**50%** |
| 🎯 Patients Seen ≤ 30 mins | Tracked |

---

## 📈 Dashboard Capabilities

### 🔹 ER Performance Analysis
- Total patient count
- Average wait time tracking
- Patient satisfaction score
- Patients seen within SLA (30 mins)

### 🔹 Patient Flow Analysis
- Patient volume by **day**
- Patient volume by **hour (heatmap)**
- Identification of peak congestion periods

### 🔹 Demographic Insights
- Patients by **age group**
- Patients by **gender**
- Patients by **race**
- Department referral distribution

### 🔹 Admission Insights
- Admitted vs Not Admitted comparison
- Admission trend visibility

---

## 🧾 Patient-Level Detail View
An interactive table enabling granular analysis with:
- Patient ID
- Patient Name (Initial + Last Name)
- Age & Gender
- Race
- Department Referral
- Wait Time
- Admission Status
- Patient Rating

---

## 🗓️ Date Range Control
- **01 April 2023 – 30 October 2024**
- Dynamic date slicer for flexible trend analysis

---

## 🖼️ Dashboard Preview

### 📌 ER Patient Flow & Performance
<img width="1535" height="939" alt="Screenshot 2026-02-09 114939" src="https://github.com/user-attachments/assets/4a349d8d-e19e-4d58-a6b1-04b77dd81315" />

### 📌 Patient Details View
<img width="1185" height="720" alt="Screenshot 2026-02-05 124927" src="https://github.com/user-attachments/assets/e648a558-77a4-43fd-b8f6-aef1635d8709" />

**View Dashboard** : https://app.powerbi.com/view?r=eyJrIjoiYjM4Y2FlZTEtODU0YS00NjlhLWI4MWQtMGQ1NDdlMWRkYTk0IiwidCI6IjIxZTZlZDczLTUyMTAtNDM3OC1iNzA1LTMxM2UxMzBlODA0MyJ9

---

## 🌐 Interactive Web Dashboard (React + Vite)
In addition to the Power BI report, this repository now includes a **fully interactive web-based dashboard** built using **React, Vite, and Chart.js**. This web application parses the ER dataset locally and allows users to explore emergency room operations directly from their browsers with premium visuals and responsive performance.

### ⚡ Key Features:
- **KPI Dashcards**: Real-time calculation of Total Inflow, Avg. Wait Time, SLA Compliance, Admission Rate, and Patient Satisfaction.
- **Cross-Filtering Visuals**: Interactive charts for daily flow, hourly trends, clinic referral waiting times, age group demographics, and admission statuses. Clicking on a chart segment automatically isolates that category.
- **Interactive Details Grid**: Sortable, searchable, and paginated data table matching the original patient-level details view.
- **Premium Interface**: A modern dark-theme glassmorphism style built with custom CSS, CSS variables, and the Google Font Outfit.

### ⚙️ How to Setup & Run Locally:
1. Ensure you have **Node.js** installed.
2. Navigate into the web dashboard directory:
   ```bash
   cd web-dashboard
   ```
3. Install required node packages:
   ```bash
   npm install
   ```
4. Start the local development server:
   ```bash
   npm run dev
   ```
5. Open your web browser and load the URL printed in the terminal (usually `http://localhost:5173/`).

---

## 🧠 Key Insights
🔹 Evening hours show the **highest patient inflow**  
🔹 Nearly **half of ER visits lead to admissions**  
🔹 Certain departments significantly impact wait times  
🔹 Strong patient satisfaction despite high ER load  
🔹 Clear opportunities for staffing optimization during peak hours  

---

## 🚀 Real-World Use Cases
✔ Hospital operations monitoring  
✔ ER performance optimization  
✔ Healthcare decision support  
---
