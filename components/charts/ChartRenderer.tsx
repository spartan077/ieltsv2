import React from 'react';
import { View, Text, StyleSheet, Dimensions, ScrollView } from 'react-native';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Spacing, Typography, BorderRadius } from '../../constants/theme';
import type { ChartData } from '../../types';

const screenWidth = Dimensions.get('window').width - Spacing.md * 2;

const chartConfig = {
  backgroundColor: Colors.surface,
  backgroundGradientFrom: Colors.surface,
  backgroundGradientTo: Colors.surface,
  color: (opacity = 1) => `rgba(79, 70, 229, ${opacity})`,
  strokeWidth: 2,
  barPercentage: 0.5,
  useShadowColorFromDataset: false,
  propsForDots: {
    r: '4',
    strokeWidth: '2',
    stroke: Colors.primary,
  },
  propsForLabels: {
    fontSize: 10,
    fontFamily: 'System',
  },
  decimalPlaces: 0,
};

interface ChartRendererProps {
  data: ChartData;
}

export function ChartRenderer({ data }: ChartRendererProps) {
  const renderLineChart = () => {
    const chartData = {
      labels: data.data.map((d: any) => d[data.xAxis || 'label'] || d.year || d.x),
      datasets: [
        {
          data: data.data.map((d: any) => {
            const valueKey = data.yAxis || 'value';
            return typeof d === 'object' ? d[valueKey] || d.y || d.value : d;
          }),
          color: (opacity = 1) => Colors.primary,
          strokeWidth: 2,
        },
      ],
    };

    return (
      <LineChart
        data={chartData}
        width={screenWidth}
        height={220}
        chartConfig={chartConfig}
        bezier
        style={styles.chart}
        withInnerLines={false}
        withOuterLines={true}
        withVerticalLines={false}
        withHorizontalLines={true}
        segments={4}
      />
    );
  };

  const renderBarChart = () => {
    const chartData = {
      labels: data.data.map((d: any) => d[data.xAxis || 'label'] || d.year || d.x),
      datasets: [
        {
          data: data.data.map((d: any) => {
            const valueKey = data.yAxis || 'value';
            return typeof d === 'object' ? d[valueKey] || d.y || d.value : d;
          }),
        },
      ],
    };

    return (
      <BarChart
        data={chartData}
        width={screenWidth}
        height={220}
        chartConfig={chartConfig}
        style={styles.chart}
        showValuesOnTopOfBars
        withInnerLines={false}
        withOuterLines={true}
        withVerticalLines={false}
        withHorizontalLines={true}
        segments={4}
      />
    );
  };

  const renderPieChart = () => {
    const pieData = data.data.map((d: any, index: number) => {
      const valueKey = data.yAxis || 'value';
      const value = typeof d === 'object' ? d[valueKey] || d.value : d;
      const label = typeof d === 'object' ? d[data.xAxis || 'label'] || d.label || `Item ${index + 1}` : `Item ${index + 1}`;

      return {
        name: label,
        population: value,
        color: getPieChartColor(index),
        legendFontColor: Colors.text,
        legendFontSize: 12,
      };
    });

    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <PieChart
          data={pieData}
          width={screenWidth}
          height={220}
          chartConfig={chartConfig}
          accessor="population"
          backgroundColor="transparent"
          paddingLeft="15"
          absolute
          style={styles.chart}
        />
      </ScrollView>
    );
  };

  const renderTable = () => {
    const headers = data.data.length > 0
      ? Object.keys(typeof data.data[0] === 'object' ? data.data[0] : { value: 'Value' })
      : [];

    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.tableContainer}>
          {/* Header Row */}
          <View style={styles.tableHeader}>
            {headers.map((header, index) => (
              <View key={index} style={styles.tableCell}>
                <Text style={styles.tableHeaderText}>
                  {header.toString().charAt(0).toUpperCase() + header.toString().slice(1)}
                </Text>
              </View>
            ))}
          </View>

          {/* Data Rows */}
          {data.data.map((row: any, rowIndex: number) => (
            <View key={rowIndex} style={styles.tableRow}>
              {headers.map((header, cellIndex) => (
                <View key={cellIndex} style={styles.tableCell}>
                  <Text style={styles.tableCellText}>
                    {typeof row === 'object' ? row[header]?.toString() || '-' : row.toString()}
                  </Text>
                </View>
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
    );
  };

  const renderMixedChart = () => {
    // For mixed or complex charts, fall back to bar chart
    return renderBarChart();
  };

  const getPieChartColor = (index: number): string => {
    const colors = [
      Colors.primary,
      Colors.secondary,
      Colors.accent,
      Colors.listening,
      Colors.reading,
      Colors.writing,
      Colors.speaking,
      '#FF6384',
      '#36A2EB',
      '#FFCE56',
    ];
    return colors[index % colors.length];
  };

  const renderChart = () => {
    switch (data.type) {
      case 'line':
        return renderLineChart();
      case 'bar':
        return renderBarChart();
      case 'pie':
        return renderPieChart();
      case 'table':
        return renderTable();
      case 'mixed':
        return renderMixedChart();
      default:
        return renderBarChart();
    }
  };

  return (
    <View style={styles.container}>
      {data.title && (
        <View style={styles.titleContainer}>
          <MaterialIcons name="insert-chart" size={20} color={Colors.primary} />
          <Text style={styles.title}>{data.title}</Text>
        </View>
      )}
      <View style={styles.chartContainer}>{renderChart()}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  title: {
    fontSize: Typography.h4,
    fontWeight: Typography.semibold,
    color: Colors.text,
    includeFontPadding: false,
  },
  chartContainer: {
    alignItems: 'center',
  },
  chart: {
    borderRadius: BorderRadius.md,
  },
  tableContainer: {
    minWidth: screenWidth - Spacing.md,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: Colors.primary + '20',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  tableCell: {
    padding: Spacing.sm,
    minWidth: 80,
    justifyContent: 'center',
  },
  tableHeaderText: {
    fontSize: Typography.bodySmall,
    fontWeight: Typography.semibold,
    color: Colors.text,
    includeFontPadding: false,
  },
  tableCellText: {
    fontSize: Typography.bodySmall,
    color: Colors.text,
    includeFontPadding: false,
  },
});

export default ChartRenderer;
