import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement,
  PointElement, ArcElement, Title, Tooltip, Legend
} from 'chart.js';
import { Bar, Line, Pie, Doughnut } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend);

const GREENS = ['#2e7d32','#388e3c','#43a047','#4caf50','#66bb6a','#81c784','#a5d6a7'];
const MIXED = ['#2e7d32','#ff8f00','#0277bd','#c62828','#7b1fa2','#00695c','#e65100'];

export function MonthlySalesChart({ data }) {
  if (!data?.labels?.length) return <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 20 }}>No sales data</p>;
  return (
    <Bar
      data={{
        labels: data.labels,
        datasets: [{ label: 'Sales (FCFA)', data: data.data, backgroundColor: '#2e7d32', borderRadius: 4 }]
      }}
      options={{ responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }}
    />
  );
}

export function LoanStatusChart({ data }) {
  if (!data?.labels?.length) return <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 20 }}>No loan data</p>;
  return (
    <Pie
      data={{
        labels: data.labels,
        datasets: [{ data: data.data, backgroundColor: ['#ff8f00','#2e7d32','#c62828','#0277bd','#757575'] }]
      }}
      options={{ responsive: true }}
    />
  );
}

export function IncomeVsExpenseChart({ data }) {
  if (!data?.labels?.length) return <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 20 }}>No financial data</p>;
  return (
    <Bar
      data={{
        labels: data.labels,
        datasets: [
          { label: 'Income', data: data.income, backgroundColor: '#2e7d32', borderRadius: 4 },
          { label: 'Expense', data: data.expense, backgroundColor: '#c62828', borderRadius: 4 }
        ]
      }}
      options={{ responsive: true, scales: { y: { beginAtZero: true } } }}
    />
  );
}

export function ProduceByCategoryChart({ data }) {
  if (!data?.labels?.length) return <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 20 }}>No produce data</p>;
  return (
    <Doughnut
      data={{
        labels: data.labels,
        datasets: [{ data: data.data, backgroundColor: GREENS.slice(0, data.labels.length) }]
      }}
      options={{ responsive: true }}
    />
  );
}
