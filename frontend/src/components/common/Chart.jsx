import React from 'react';
import { Box, Paper, Typography, Chip, useTheme } from '@mui/material';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  AreaChart,
  Area,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ComposedChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
  LabelList,
} from 'recharts';

const Chart = ({
  type = 'bar',
  data = [],
  xAxisKey = 'name',
  yAxisKey = 'value',
  series = [],
  colors = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'],
  height = 300,
  width = '100%',
  title,
  subtitle,
  showGrid = true,
  showTooltip = true,
  showLegend = true,
  stacked = false,
  barSize = 20,
  radius = [4, 4, 0, 0],
  pieInnerRadius = 0,
  pieOuterRadius = 80,
  donut = false,
  animate = true,
  xAxisLabel,
  yAxisLabel,
  tooltipFormatter,
  labelFormatter,
  valueFormatter = (value) => value,
  className,
  sx = {},
}) => {
  const theme = useTheme();

  const renderBarChart = () => (
    <ResponsiveContainer width={width} height={height}>
      <BarChart data={data}>
        {showGrid && <CartesianGrid strokeDasharray="3 3" />}
        <XAxis
          dataKey={xAxisKey}
          label={xAxisLabel ? { value: xAxisLabel, position: 'insideBottom', offset: -5 } : undefined}
        />
        <YAxis
          label={yAxisLabel ? { value: yAxisLabel, angle: -90, position: 'insideLeft' } : undefined}
        />
        {showTooltip && <Tooltip formatter={tooltipFormatter} />}
        {showLegend && <Legend />}
        {series.length > 0 ? (
          series.map((s, index) => (
            <Bar
              key={s.key || index}
              dataKey={s.key || s}
              name={s.name || s}
              fill={s.color || colors[index % colors.length]}
              stackId={stacked ? 'stack' : undefined}
              barSize={s.barSize || barSize}
              radius={radius}
            >
              {s.label && (
                <LabelList dataKey={s.key || s} position="top" formatter={valueFormatter} />
              )}
            </Bar>
          ))
        ) : (
          <Bar
            dataKey={yAxisKey}
            fill={colors[0]}
            barSize={barSize}
            radius={radius}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color || colors[index % colors.length]} />
            ))}
          </Bar>
        )}
      </BarChart>
    </ResponsiveContainer>
  );

  const renderLineChart = () => (
    <ResponsiveContainer width={width} height={height}>
      <LineChart data={data}>
        {showGrid && <CartesianGrid strokeDasharray="3 3" />}
        <XAxis dataKey={xAxisKey} />
        <YAxis />
        {showTooltip && <Tooltip formatter={tooltipFormatter} />}
        {showLegend && <Legend />}
        {series.length > 0 ? (
          series.map((s, index) => (
            <Line
              key={s.key || index}
              type="monotone"
              dataKey={s.key || s}
              name={s.name || s}
              stroke={s.color || colors[index % colors.length]}
              strokeWidth={s.strokeWidth || 2}
              dot={s.dot || { r: 4 }}
              activeDot={{ r: 6 }}
            />
          ))
        ) : (
          <Line
            type="monotone"
            dataKey={yAxisKey}
            stroke={colors[0]}
            strokeWidth={2}
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
          />
        )}
      </LineChart>
    </ResponsiveContainer>
  );

  const renderPieChart = () => {
    const pieData = series.length > 0 ? series : data;
    
    return (
      <ResponsiveContainer width={width} height={height}>
        <PieChart>
          <Pie
            data={pieData}
            cx="50%"
            cy="50%"
            innerRadius={donut ? pieInnerRadius || 60 : pieInnerRadius}
            outerRadius={pieOuterRadius}
            dataKey={yAxisKey}
            nameKey={xAxisKey}
            label={labelFormatter}
            labelLine
            animation={animate}
          >
            {pieData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color || colors[index % colors.length]} />
            ))}
          </Pie>
          {showTooltip && <Tooltip formatter={tooltipFormatter} />}
          {showLegend && <Legend />}
        </PieChart>
      </ResponsiveContainer>
    );
  };

  const renderAreaChart = () => (
    <ResponsiveContainer width={width} height={height}>
      <AreaChart data={data}>
        {showGrid && <CartesianGrid strokeDasharray="3 3" />}
        <XAxis dataKey={xAxisKey} />
        <YAxis />
        {showTooltip && <Tooltip formatter={tooltipFormatter} />}
        {showLegend && <Legend />}
        {series.length > 0 ? (
          series.map((s, index) => (
            <Area
              key={s.key || index}
              type="monotone"
              dataKey={s.key || s}
              name={s.name || s}
              stroke={s.color || colors[index % colors.length]}
              fill={s.color || colors[index % colors.length]}
              fillOpacity={0.3}
              stackId={stacked ? 'stack' : undefined}
            />
          ))
        ) : (
          <Area
            type="monotone"
            dataKey={yAxisKey}
            stroke={colors[0]}
            fill={colors[0]}
            fillOpacity={0.3}
          />
        )}
      </AreaChart>
    </ResponsiveContainer>
  );

  const renderRadarChart = () => (
    <ResponsiveContainer width={width} height={height}>
      <RadarChart outerRadius="80%" data={data}>
        <PolarGrid />
        <PolarAngleAxis dataKey={xAxisKey} />
        <PolarRadiusAxis angle={30} domain={[0, 'auto']} />
        {showTooltip && <Tooltip formatter={tooltipFormatter} />}
        {showLegend && <Legend />}
        {series.length > 0 ? (
          series.map((s, index) => (
            <Radar
              key={s.key || index}
              name={s.name || s}
              dataKey={s.key || s}
              stroke={s.color || colors[index % colors.length]}
              fill={s.color || colors[index % colors.length]}
              fillOpacity={0.6}
            />
          ))
        ) : (
          <Radar
            name="Value"
            dataKey={yAxisKey}
            stroke={colors[0]}
            fill={colors[0]}
            fillOpacity={0.6}
          />
        )}
      </RadarChart>
    </ResponsiveContainer>
  );

  const renderComposedChart = () => (
    <ResponsiveContainer width={width} height={height}>
      <ComposedChart data={data}>
        {showGrid && <CartesianGrid strokeDasharray="3 3" />}
        <XAxis dataKey={xAxisKey} />
        <YAxis />
        {showTooltip && <Tooltip formatter={tooltipFormatter} />}
        {showLegend && <Legend />}
        {series.map((s, index) => {
          switch (s.type) {
            case 'bar':
              return (
                <Bar
                  key={s.key || index}
                  dataKey={s.key || s}
                  name={s.name || s}
                  fill={s.color || colors[index % colors.length]}
                  barSize={s.barSize || barSize}
                  radius={radius}
                />
              );
            case 'line':
              return (
                <Line
                  key={s.key || index}
                  type="monotone"
                  dataKey={s.key || s}
                  name={s.name || s}
                  stroke={s.color || colors[index % colors.length]}
                  strokeWidth={s.strokeWidth || 2}
                />
              );
            case 'area':
              return (
                <Area
                  key={s.key || index}
                  type="monotone"
                  dataKey={s.key || s}
                  name={s.name || s}
                  stroke={s.color || colors[index % colors.length]}
                  fill={s.color || colors[index % colors.length]}
                  fillOpacity={0.3}
                />
              );
            case 'scatter':
              return (
                <Scatter
                  key={s.key || index}
                  dataKey={s.key || s}
                  name={s.name || s}
                  fill={s.color || colors[index % colors.length]}
                />
              );
            default:
              return null;
          }
        })}
      </ComposedChart>
    </ResponsiveContainer>
  );

  const renderChart = () => {
    switch (type) {
      case 'bar':
        return renderBarChart();
      case 'line':
        return renderLineChart();
      case 'pie':
        return renderPieChart();
      case 'area':
        return renderAreaChart();
      case 'radar':
        return renderRadarChart();
      case 'composed':
        return renderComposedChart();
      default:
        return renderBarChart();
    }
  };

  return (
    <Paper
      elevation={0}
      variant="outlined"
      sx={{
        p: 2,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        ...sx,
      }}
      className={className}
    >
      {/* Header */}
      {(title || subtitle) && (
        <Box sx={{ mb: 2 }}>
          {title && (
            <Typography variant="h6" component="h3" gutterBottom>
              {title}
            </Typography>
          )}
          {subtitle && (
            <Typography variant="body2" color="text.secondary">
              {subtitle}
            </Typography>
          )}
        </Box>
      )}

      {/* Chart */}
      <Box sx={{ flex: 1, minHeight: 0, position: 'relative' }}>
        {renderChart()}
      </Box>

      {/* Legend (if not using recharts legend) */}
      {type === 'pie' && !showLegend && (
        <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {(series.length > 0 ? series : data).map((item, index) => (
            <Chip
              key={index}
              size="small"
              label={`${item[xAxisKey]}: ${valueFormatter(item[yAxisKey])}`}
              sx={{
                bgcolor: colors[index % colors.length],
                color: 'white',
                '& .MuiChip-label': { fontWeight: 500 },
              }}
            />
          ))}
        </Box>
      )}
    </Paper>
  );
};

// Predefined chart components
export const BarChartComponent = (props) => <Chart {...props} type="bar" />;
export const LineChartComponent = (props) => <Chart {...props} type="line" />;
export const PieChartComponent = (props) => <Chart {...props} type="pie" />;
export const AreaChartComponent = (props) => <Chart {...props} type="area" />;
export const RadarChartComponent = (props) => <Chart {...props} type="radar" />;
export const ComposedChartComponent = (props) => <Chart {...props} type="composed" />;
export const DonutChartComponent = (props) => <Chart {...props} type="pie" donut />;

export default Chart;