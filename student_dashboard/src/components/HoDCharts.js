import React, { useState, useEffect } from "react"; // Added useState and useEffect
import { Line, Pie } from "react-chartjs-2"; // Correct import for Line and Pie
import axios from "axios"; // Added axios import
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
} from "chart.js";

// Register necessary Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement);

const HoDCharts = () => {
  const [counselorData, setCounselorData] = useState({});
  const [categoryData, setCategoryData] = useState({});
  const [batchData, setBatchData] = useState({});
  const [statusData, setStatusData] = useState({});
  const [lineChartData, setLineChartData] = useState({
    labels: [],
    datasets: [
      {
        label: "Counseling Sessions Conducted",
        data: [],
        borderColor: "rgba(75,192,192,1)",
        fill: false,
      },
    ],
  });

  const fetchData = async () => {
    try {
      const response = await axios.get("http://localhost:3000/api/problems/access/HoD");
      const data = response.data;

      if (!Array.isArray(data)) {
        console.error("Invalid data format from API:", data);
        return;
      }

      // Process Data for Charts
      const counselorCount = {};
      const categoryCount = {};
      const batchCount = {};
      const statusCount = { Solved: 0, Pending: 0 };
      const labels = [];
      const lineData = [];

      data.forEach((entry) => {
        const counselor = entry.counselor || "Unknown";
        counselorCount[counselor] = (counselorCount[counselor] || 0) + 1;

        const category = entry.category || "Other";
        categoryCount[category] = (categoryCount[category] || 0) + 1;

        const batchYear = entry.batch_year || "Unknown";
        batchCount[batchYear] = (batchCount[batchYear] || 0) + 1;

        const status = entry.status || "Pending";
        statusCount[status] = (statusCount[status] || 0) + 1;

        const date = new Date(entry.date_of_counseling);
        const formattedDate = `${date.getDate().toString().padStart(2, "0")}-${(date.getMonth() + 1)
          .toString()
          .padStart(2, "0")}-${date.getFullYear()}`;
        labels.push(formattedDate);
        lineData.push(entry.status === "Solved" ? 1 : 0);
      });

      setCounselorData(counselorCount);
      setCategoryData(categoryCount);
      setBatchData(batchCount);
      setStatusData(statusCount);
      setLineChartData({
        labels: labels,
        datasets: [
          {
            label: "Counseling Sessions Conducted",
            data: lineData,
            borderColor: "rgba(75,192,192,1)",
            borderWidth: 2,
            pointRadius: 4,
            fill: false,
          },
        ],
      });
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const createPieChartData = (dataObject, label) => ({
    labels: Object.keys(dataObject),
    datasets: [
      {
        label,
        data: Object.values(dataObject),
        backgroundColor: ["#FF6384", "#36A2EB", "#FFCE56", "#4BC0C0", "#9966FF"],
        hoverOffset: 4,
      },
    ],
  });

  return (
    <div className="charts-container" style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>
      <h2 style={{ textAlign: "center", marginBottom: "0px" }}>HoD Dashboard - Counseling Statistics</h2>

      {/* First Row of Charts */}
      <div className="charts-row" style={{ display: "flex", gap: "30px", justifyContent: "space-between" }}>
        <div className="chart-item" style={{ flex: "1 1 calc(50% - 30px)", minWidth: "300px", borderRadius: "10px", overflow: "hidden", boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)", background: "#fff" }}>
          <h3 style={{ textAlign: "center", margin: "20px 0" }}>Sessions by Category</h3>
          <Pie data={createPieChartData(categoryData, "Category Sessions")} />
        </div>

        <div className="chart-item" style={{ flex: "1 1 calc(50% - 30px)", minWidth: "300px", borderRadius: "10px", overflow: "hidden", boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)", background: "#fff" }}>
          <h3 style={{ textAlign: "center", margin: "20px 0" }}>Status Distribution</h3>
          <Pie data={createPieChartData(statusData, "Status Sessions")} />
        </div>
      </div>

      {/* Second Row of Charts */}
      <div className="charts-row" style={{ display: "flex", gap: "30px", justifyContent: "space-between", marginTop: "40px" }}>
        <div className="chart-item" style={{ flex: "1 1 calc(50% - 30px)", minWidth: "300px", borderRadius: "10px", overflow: "hidden", boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)", background: "#fff" }}>
          <h3 style={{ textAlign: "center", margin: "20px 0" }}>Batch-wise Sessions</h3>
          <Pie data={createPieChartData(batchData, "Batch Sessions")} />
        </div>

        <div className="chart-item" style={{ flex: "1 1 calc(50% - 30px)", minWidth: "300px", borderRadius: "10px", overflow: "hidden", boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)", background: "#fff" }}>
          <h3 style={{ textAlign: "center", margin: "20px 0" }}>Sessions by Counselor</h3>
          <Pie data={createPieChartData(counselorData, "Counselor Sessions")} />
        </div>
      </div>

      {/* Line Chart Section */}
      <div className="line-chart-container" style={{ marginTop: "40px", display: "flex", justifyContent: "center", height: "500px" }}>
        <div className="chart-item" style={{ width: "800px", maxWidth: "2000px", height: "400px", borderRadius: "10px", overflow: "hidden", boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)", background: "#fff" }}>
          <h3 style={{ textAlign: "center", margin: "20px 0" }}>Counseling Sessions Conducted Over Time</h3>
          <Line
            data={lineChartData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  position: "top",
                },
                tooltip: {
                  enabled: true,
                },
              },
              layout: {
                padding: {
                  top: 20,
                  bottom: 60,
                },
              },
              scales: {
                x: {
                  grid: {
                    display: true,
                    color: "rgba(0, 0, 0, 0.1)",
                  },
                  ticks: {
                    autoSkip: false, // Ensure all labels are displayed
                    maxRotation: 90, // Rotate labels to prevent overlap
                    minRotation: 0,
                    font: {
                      size: 12, // Adjust font size if needed
                    },
                  },
                },
                y: {
                  grid: {
                    display: true,
                    color: "rgba(0, 0, 0, 0.1)",
                  },
                  ticks: {
                    font: {
                      size: 12, // Adjust font size if needed
                    },
                  },
                },
              },
            }}
          />

        </div>
      </div>
    </div>
  );
};

export default HoDCharts;
