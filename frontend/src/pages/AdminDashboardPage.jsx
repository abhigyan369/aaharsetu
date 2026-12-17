import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Doughnut, Line } from 'react-chartjs-2';
import {
  Package,
  Clock,
  CheckCircle2,
  HandHeart,
  HandPlatter,
  RefreshCw,
  AlertCircle,
  TrendingUp,
  PieChart,
} from 'lucide-react';
import { adminApi } from '../services/api';
import './AdminDashboardPage.css';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

ChartJS.defaults.font.family =
  "'Inter', 'Airbnb Cereal VF', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
ChartJS.defaults.color = '#66736b';

// Cohesive green-forward palette with warm/slate accents so adjacent slices
// and legend dots stay easy to distinguish.
const CHART_PALETTE = [
  '#145c43',
  '#287a5b',
  '#7fb89b',
  '#b9e4ce',
  '#d9b36a',
  '#5c7f8c',
  '#8a948d',
];

const CHART_TOOLTIP = {
  backgroundColor: '#0b382b',
  titleColor: '#ffffff',
  bodyColor: '#ffffff',
  titleFont: { size: 12, weight: '600' },
  bodyFont: { size: 12 },
  padding: 10,
  cornerRadius: 8,
  boxPadding: 4,
  displayColors: true,
};

export const AdminDashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await adminApi.getStats();
      setStats(data);
    } catch (err) {
      setError(
        err.message || 'Failed to fetch admin stats. Ensure you are logged in as an admin.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading && !stats) {
    return (
      <div className="container page-section">
        <div className="loading-block" role="status" aria-live="polite">
          <span className="spinner" aria-hidden="true" />
          <span>Loading platform analytics…</span>
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="container container--narrow page-section">
        <div className="empty-state">
          <span className="empty-state__icon" aria-hidden="true">
            <AlertCircle size={24} />
          </span>
          <h3>Unable to load analytics</h3>
          <p>{error || 'Unable to load statistics.'}</p>
          <button type="button" className="btn btn-primary btn-pill" onClick={fetchStats}>
            <RefreshCw size={15} /> Try again
          </button>
        </div>
      </div>
    );
  }

  const generatedDate = stats.generated_at ? new Date(stats.generated_at) : null;
  const generatedLabel =
    generatedDate && !Number.isNaN(generatedDate.getTime())
      ? generatedDate.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })
      : stats.generated_at || 'Just now';

  const statCards = [
    {
      label: 'Total listings',
      value: stats.total_listings,
      icon: Package,
      tone: 'ink',
      hint: 'All food shared on the platform',
    },
    {
      label: 'Active listings',
      value: stats.active_listings,
      icon: Clock,
      tone: 'primary',
      hint: 'Available for pickup right now',
    },
    {
      label: 'Meals saved',
      value: stats.completed_pickups,
      icon: CheckCircle2,
      tone: 'success',
      hint: 'Completed pickups',
    },
    {
      label: 'Donors',
      value: stats.total_donors,
      icon: HandHeart,
      tone: 'soft',
      hint: 'Kitchens, stores & individuals',
    },
    {
      label: 'Receivers',
      value: stats.total_receivers,
      icon: HandPlatter,
      tone: 'mint',
      hint: 'NGOs, shelters & community groups',
    },
  ];

  const foodTypeLabels = stats.food_type_labels || [];
  const foodTypeCounts = stats.food_type_counts || [];
  const totalFoodCounts = foodTypeCounts.reduce((sum, n) => sum + (Number(n) || 0), 0);

  // 1. Food Type Doughnut Chart Data
  const foodTypeChartData = {
    labels: foodTypeLabels,
    datasets: [
      {
        label: 'Food listings',
        data: foodTypeCounts,
        backgroundColor: foodTypeLabels.map(
          (_, idx) => CHART_PALETTE[idx % CHART_PALETTE.length]
        ),
        borderColor: '#ffffff',
        borderWidth: 3,
        hoverOffset: 6,
      },
    ],
  };

  const foodTypeChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '66%',
    plugins: {
      legend: { display: false },
      tooltip: CHART_TOOLTIP,
    },
  };

  // 2. 30-Day Time Series Line Chart Data
  const timeSeriesLabels = stats.timeseries_labels || [];
  const timeSeriesCounts = stats.timeseries_counts || [];

  const timeSeriesChartData = {
    labels: timeSeriesLabels,
    datasets: [
      {
        label: 'Listings created',
        data: timeSeriesCounts,
        borderColor: '#145c43',
        backgroundColor: 'rgba(20, 92, 67, 0.08)',
        borderWidth: 2.5,
        tension: 0.35,
        fill: true,
        pointRadius: 3,
        pointHoverRadius: 5,
        pointBackgroundColor: '#145c43',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
      },
    ],
  };

  const timeSeriesChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: CHART_TOOLTIP,
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: {
          color: '#66736b',
          font: { size: 11 },
          maxRotation: 0,
          autoSkip: true,
          maxTicksLimit: 8,
        },
      },
      y: {
        beginAtZero: true,
        grid: { color: '#e5eae5' },
        border: { display: false },
        ticks: {
          color: '#66736b',
          font: { size: 11 },
          precision: 0,
        },
      },
    },
  };

  return (
    <div className="container container--wide page-section admin-dashboard">
      <div className="page-header">
        <div>
          <p className="eyebrow">Admin analytics</p>
          <h1 className="page-title">Community impact dashboard</h1>
          <p className="page-subtitle">
            Platform metrics generated at {generatedLabel} · OpenStreetMap-powered redistribution
            across the community.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchStats}
          className="btn btn-outline btn-pill"
          disabled={loading}
        >
          <RefreshCw size={15} className={loading ? 'is-spinning' : ''} />
          {loading ? 'Refreshing…' : 'Refresh data'}
        </button>
      </div>

      {/* Overview stat cards */}
      <div className="admin-stats">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="admin-stat card">
              <span
                className={`admin-stat__icon admin-stat__icon--${card.tone}`}
                aria-hidden="true"
              >
                <Icon size={19} />
              </span>
              <div className="admin-stat__copy">
                <span className="admin-stat__label">{card.label}</span>
                <span className="admin-stat__value">{card.value}</span>
                <span className="admin-stat__hint">{card.hint}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="admin-charts">
        <section className="admin-chart-card card">
          <div className="admin-chart-card__head">
            <div>
              <span className="admin-chart-card__icon" aria-hidden="true">
                <PieChart size={17} />
              </span>
              <div>
                <h2>Food type breakdown</h2>
                <p>Share of listings by category</p>
              </div>
            </div>
          </div>

          {foodTypeLabels.length > 0 ? (
            <div className="admin-chart-card__body admin-chart-card__body--doughnut">
              <div className="admin-chart-canvas admin-chart-canvas--doughnut">
                <Doughnut data={foodTypeChartData} options={foodTypeChartOptions} />
                <div className="admin-doughnut-center" aria-hidden="true">
                  <strong>{totalFoodCounts}</strong>
                  <span>listings</span>
                </div>
              </div>

              <ul className="admin-legend">
                {foodTypeLabels.map((label, idx) => {
                  const count = Number(foodTypeCounts[idx]) || 0;
                  const pct = totalFoodCounts > 0 ? Math.round((count / totalFoodCounts) * 100) : 0;
                  return (
                    <li key={label} className="admin-legend__row">
                      <span
                        className="admin-legend__dot"
                        style={{ background: CHART_PALETTE[idx % CHART_PALETTE.length] }}
                        aria-hidden="true"
                      />
                      <span className="admin-legend__label">{label}</span>
                      <span className="admin-legend__value">
                        {count} <em>· {pct}%</em>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : (
            <p className="admin-chart-empty">No food type data available yet.</p>
          )}
        </section>

        <section className="admin-chart-card card">
          <div className="admin-chart-card__head">
            <div>
              <span className="admin-chart-card__icon" aria-hidden="true">
                <TrendingUp size={17} />
              </span>
              <div>
                <h2>30-day listing activity</h2>
                <p>New listings created each day</p>
              </div>
            </div>
          </div>

          <div className="admin-chart-canvas admin-chart-canvas--line">
            {timeSeriesLabels.length > 0 ? (
              <Line data={timeSeriesChartData} options={timeSeriesChartOptions} />
            ) : (
              <p className="admin-chart-empty">No activity data for the last 30 days.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
