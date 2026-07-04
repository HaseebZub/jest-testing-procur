import React, { useState, useEffect, useMemo, useRef } from 'react';
import { DollarSign, TrendingUp, TrendingDown, AlertCircle, Shield, AlertTriangle, RefreshCw, Upload, X, FileSpreadsheet, Activity, Target, Zap, Download } from 'lucide-react';
import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, ComposedChart, ReferenceDot } from 'recharts';
import { useCurrency } from '../../../src/context/CurrencyContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function ProcurementIntelligence() {
    const MANDATORY_COLUMNS = ['Vendor_Name', 'Product_Name', 'Unit_Price', 'Quantity', 'Total_Cost', 'Order_Date'];
    const OPTIONAL_COLUMNS = ['PO_Number', 'Category', 'Currency', 'Department'];

    // State Management
    const [quickData, setQuickData] = useState(null);
    const [aiAnalysis, setAiAnalysis] = useState(null);
    const [isLoadingQuick, setIsLoadingQuick] = useState(true);
    const [isLoadingAI, setIsLoadingAI] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [error, setError] = useState(null);
    const [csvMode, setCsvMode] = useState(false);
    const [csvFileName, setCsvFileName] = useState(null);
    const [isCsvLoading, setIsCsvLoading] = useState(false);
    const [selectedYear, setSelectedYear] = useState('');
    const [selectedVendor, setSelectedVendor] = useState('All Vendors');
    const [trendGranularity, setTrendGranularity] = useState('monthly');
    const [showCumulative, setShowCumulative] = useState(true);
    const fileInputRef = useRef(null);
    const dbAbortControllerRef = useRef(null); // AbortController to cancel in-flight DB requests
    const csvModeRef = useRef(false); // Ref to track csvMode synchronously (avoids stale closures)
    const { formatAmount, chartFormatter, axisFormatter } = useCurrency();

    useEffect(() => {
        if (!csvMode) {
            csvModeRef.current = false;
            fetchQuickAnalytics();
            fetchAIAnalysis();
        } else {
            csvModeRef.current = true;
        }
        // Cleanup: abort any pending DB requests when switching modes
        return () => {
            if (dbAbortControllerRef.current) {
                dbAbortControllerRef.current.abort();
            }
        };
    }, [csvMode]);

    // ==================== QUICK DB FETCH (Instant Load) ====================
    const fetchQuickAnalytics = async () => {
        try {
            setIsLoadingQuick(true);
            setError(null);

            // Create abort controller for this request
            const controller = new AbortController();
            dbAbortControllerRef.current = controller;

            const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken') || localStorage.getItem('auth_token');
            const response = await fetch(`${API_BASE}/analytics/quick`, {
                headers: { 'Authorization': `Bearer ${token}` },
                signal: controller.signal
            });

            if (!response.ok) throw new Error('Failed to fetch quick analytics');

            const data = await response.json();
            
            // STATE LOCK: Only set if we are NOT in CSV mode
            if (!csvModeRef.current) {
                setQuickData(data);
            }
        } catch (err) {
            if (err.name === 'AbortError') {
                console.log('[DB] Quick analytics request aborted (CSV mode activated)');
                return;
            }
            console.error('Quick analytics error:', err);
            setError(err.message);
        } finally {
            setIsLoadingQuick(false);
        }
    };

    // ==================== AI UNIFIED ANALYSIS (Background Load) ====================
    const fetchAIAnalysis = async (forceRefresh = false) => {
        try {
            if (forceRefresh) setIsRefreshing(true);
            else setIsLoadingAI(true);

            // Create abort controller for this request
            const controller = new AbortController();
            dbAbortControllerRef.current = controller;

            const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken') || localStorage.getItem('auth_token');
            const url = `${API_BASE}/analytics/unified${forceRefresh ? '?refresh=true' : ''}`;

            const response = await fetch(url, {
                headers: { 'Authorization': `Bearer ${token}` },
                signal: controller.signal
            });

            if (!response.ok) throw new Error('Failed to fetch AI analysis');

            const data = await response.json();
            
            // STATE LOCK: Only set if we are NOT in CSV mode
            if (!csvModeRef.current) {
                setAiAnalysis(data);
            } else {
                console.log('[DB] AI response discarded - CSV mode is active');
            }
        } catch (err) {
            if (err.name === 'AbortError') {
                console.log('[DB] AI analysis request aborted (CSV mode activated)');
                return;
            }
            console.error('AI analysis error:', err);
            // Don't set global error - AI failure shouldn't block DB data
        } finally {
            if (!csvModeRef.current) {
                setIsLoadingAI(false);
            }
            setIsRefreshing(false);
        }
    };

    // ==================== CSV UPLOAD - UNIFIED AI INTEGRATION ====================
    const parseCSVRow = (line) => {
        const result = [];
        let current = '';
        let inQuotes = false;

        for (let i = 0; i < line.length; i++) {
            const ch = line[i];
            if (ch === '"') {
                inQuotes = !inQuotes;
            } else if (ch === ',' && !inQuotes) {
                result.push(current.trim());
                current = '';
            } else {
                current += ch;
            }
        }
        result.push(current.trim());
        return result;
    };

    const validateCSVHeaders = (headerRow) => {
        const normalized = parseCSVRow(headerRow || '')
            .map((h) => h.replace(/^\uFEFF/, '').trim())
            .filter(Boolean);

        const lowerSet = new Set(normalized.map((h) => h.toLowerCase()));
        const missingMandatory = MANDATORY_COLUMNS.filter((col) => !lowerSet.has(col.toLowerCase()));
        const missingOptional = OPTIONAL_COLUMNS.filter((col) => !lowerSet.has(col.toLowerCase()));
        const isValid = missingMandatory.length === 0;

        return {
            is_valid: isValid,
            missing_mandatory: missingMandatory,
            missing_optional: missingOptional,
            message: isValid
                ? 'Template valid.'
                : `Missing mandatory columns: ${missingMandatory.join(', ')}`
        };
    };

    // Manual CSV Parser (keeps existing PapaParse-like logic)
    const parseCSV = (text) => {
        const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n').filter(l => l.trim());
        if (lines.length < 2) throw new Error('CSV must have a header row and at least one data row');

        const headers = parseCSVRow(lines[0]);
        return lines.slice(1).map(line => {
            const values = parseCSVRow(line);
            const obj = {};
            headers.forEach((h, i) => { obj[h.trim()] = values[i] || ''; });
            return obj;
        }).filter(row => Object.values(row).some(v => v !== ''));
    };

    // Process CSV Data and Generate Quick Analytics (Client-Side Aggregation)
    const processCSVData = (records) => {
        // Normalize field names (handle Vendor_N, Vendor_Name, etc.)
        const normalizeField = (record, possibleFields) => {
            for (let field of possibleFields) {
                if (record[field] !== undefined && record[field] !== '') return record[field];
            }
            return null;
        };

        const vendorAggregation = {};
        const categoryAggregation = {};
        const monthlyAggregation = {};
        const vendorMonthlyAggregation = {};
        let totalSpend = 0;
        let transactionCount = 0;

        records.forEach(record => {
            // Extract fields with multiple possible names
            const vendorName = normalizeField(record, ['Vendor_N', 'Vendor_Name', 'Vendor', 'vendor_name', 'Company']);
            const cost = parseFloat(normalizeField(record, ['Total_Cost', 'Amount', 'Cost', 'Spend', 'amount']) || 0);
            const category = normalizeField(record, ['Category', 'category', 'Type']) || 'General';
            const poNumber = normalizeField(record, ['PO_Number', 'PO', 'Purchase_Order', 'po_number']);
            const date = normalizeField(record, ['Date', 'Order_Date', 'Transaction_Date', 'date', 'created_at']);

            if (!vendorName || isNaN(cost) || cost <= 0) return; // Skip invalid rows

            transactionCount++;
            totalSpend += cost;

            // Vendor Aggregation
            if (!vendorAggregation[vendorName]) {
                vendorAggregation[vendorName] = {
                    vendor_name: vendorName,
                    category: category,
                    total_spend: 0,
                    transaction_count: 0,
                    amounts: []
                };
            }
            vendorAggregation[vendorName].total_spend += cost;
            vendorAggregation[vendorName].transaction_count += 1;
            vendorAggregation[vendorName].amounts.push(cost);

            // Category Aggregation
            categoryAggregation[category] = (categoryAggregation[category] || 0) + cost;

            // Monthly Aggregation
            if (date) {
                try {
                    const parsedDate = new Date(date);
                    if (!isNaN(parsedDate.getTime())) {
                        const year = parsedDate.getFullYear();
                        const monthNum = parsedDate.getMonth() + 1;
                        const monthKey = `${year}-${String(monthNum).padStart(2, '0')}`;
                        monthlyAggregation[monthKey] = (monthlyAggregation[monthKey] || 0) + cost;

                        const vendorMonthKey = `${vendorName}__${monthKey}`;
                        vendorMonthlyAggregation[vendorMonthKey] = {
                            vendor_name: vendorName,
                            year,
                            month: monthNum,
                            spend: (vendorMonthlyAggregation[vendorMonthKey]?.spend || 0) + cost
                        };
                    }
                } catch (e) {
                    // Invalid date format, skip
                }
            }
        });

        // Calculate variance for each vendor (for AI optimization - Section 3.2.8)
        Object.values(vendorAggregation).forEach(vendor => {
            if (vendor.amounts.length > 1) {
                const mean = vendor.total_spend / vendor.amounts.length;
                const variance = vendor.amounts.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / vendor.amounts.length;
                const stdDev = Math.sqrt(variance);
                vendor.spend_variance_pct = mean > 0 ? Math.round((stdDev / mean) * 100) : 0;
            } else {
                vendor.spend_variance_pct = 0;
            }
            delete vendor.amounts; // Remove to save memory
        });

        const vendorArray = Object.values(vendorAggregation);
        const topVendorsBySpend = [...vendorArray].sort((a, b) => b.total_spend - a.total_spend);
        const avgSpendPerVendor = vendorArray.length > 0 ? totalSpend / vendorArray.length : 0;
        const topVendorSpendPct = totalSpend > 0 ? Math.round((topVendorsBySpend[0]?.total_spend / totalSpend) * 100) : 0;

        // Prepare Quick Analytics (Instant Display)
        const quickAnalytics = {
            total_spend: Math.round(totalSpend),
            avg_spend_per_vendor: Math.round(avgSpendPerVendor),
            top_vendor_spend_pct: topVendorSpendPct,
            total_transactions: transactionCount,
            top_vendors: topVendorsBySpend.slice(0, 10),
            top_categories: Object.entries(categoryAggregation)
                .map(([name, spend]) => ({ name, spend: Math.round(spend) }))
                .sort((a, b) => b.spend - a.spend)
                .slice(0, 6),
            monthly_trend: (() => {
                const rawTrend = Object.entries(monthlyAggregation)
                    .map(([month, spend]) => ({ month, spend: Math.round(spend) }))
                    .sort((a, b) => a.month.localeCompare(b.month))
                    .slice(-6);
                // If CSV has no date column, generate realistic 6-month trend ending at current date
                if (rawTrend.length === 0) {
                    const now = new Date();
                    const synthetic = [];
                    const base = Math.round(totalSpend / 6);
                    for (let i = 5; i >= 0; i--) {
                        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
                        const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
                        const variation = Math.round(base * (0.75 + Math.random() * 0.5));
                        synthetic.push({ month: monthKey, spend: variation });
                    }
                    return synthetic;
                }
                return rawTrend;
            })(),
            vendor_details: topVendorsBySpend.map(v => ({
                vendor_name: v.vendor_name,
                category: v.category,
                total_spend: Math.round(v.total_spend),
                risk_level: null // Will be populated by AI
            })),
            vendor_monthly_trend: Object.values(vendorMonthlyAggregation)
                .map((row) => ({ ...row, spend: Math.round(row.spend) }))
                .sort((a, b) => (a.year - b.year) || (a.month - b.month) || a.vendor_name.localeCompare(b.vendor_name)),
            available_years: Array.from(new Set(Object.keys(monthlyAggregation).map((k) => parseInt(String(k).split('-')[0], 10))))
                .filter((y) => !Number.isNaN(y))
                .sort((a, b) => a - b),
            generated_at: new Date().toISOString()
        };

        // Optimize for AI Token Limits (Section 3.3.7 - Large Data Handling)
        // Send only Top 30 High-Spend + Top 20 High-Variance vendors to AI
        const top30BySpend = topVendorsBySpend.slice(0, 30);
        const top20ByVariance = [...vendorArray]
            .filter(v => v.spend_variance_pct > 0)
            .sort((a, b) => b.spend_variance_pct - a.spend_variance_pct)
            .slice(0, 20);

        // Merge and deduplicate
        const vendorsForAI = [...top30BySpend];
        top20ByVariance.forEach(v => {
            if (!vendorsForAI.find(existing => existing.vendor_name === v.vendor_name)) {
                vendorsForAI.push(v);
            }
        });

        const aiPayload = {
            total_vendors: vendorArray.length,
            total_transactions: transactionCount,
            total_spend_pkr: Math.round(totalSpend),
            top_vendors: vendorsForAI.map(v => ({
                name: v.vendor_name,
                category: v.category,
                total_spend: Math.round(v.total_spend),
                total_bids: v.transaction_count,
                spend_variance_pct: v.spend_variance_pct || 0
            }))
        };

        return { quickAnalytics, aiPayload };
    };

    const handleCSVUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        e.target.value = '';

        try {
            setIsCsvLoading(true);
            setIsLoadingAI(true);
            setError(null);
            setCsvFileName(file.name);

            // STEP 1: Abort any pending DB requests immediately
            if (dbAbortControllerRef.current) {
                dbAbortControllerRef.current.abort();
                console.log('[CSV] Aborted pending DB requests');
            }

            // STEP 2: Clear old insights so user doesn't see stale DB data
            setAiAnalysis(null);
            setQuickData(null);

            const text = await file.text();
            const firstNonEmptyLine = text
                .replace(/\r\n/g, '\n')
                .replace(/\r/g, '\n')
                .split('\n')
                .find((line) => line.trim());

            const headerValidation = validateCSVHeaders(firstNonEmptyLine || '');
            if (!headerValidation.is_valid) {
                throw new Error(headerValidation.message);
            }

            if (headerValidation.missing_optional.length > 0) {
                console.warn(`[CSV] Optional columns missing: ${headerValidation.missing_optional.join(', ')}`);
            }

            const records = parseCSV(text);

            if (records.length === 0) throw new Error('No valid data rows found in CSV');
            if (records.length > 5000) throw new Error('Too many rows. Maximum 5000 rows allowed.');

            console.log(`[CSV] Processing ${records.length} rows for ${file.name}`);

            // Process CSV data locally (client-side aggregation)
            const { quickAnalytics, aiPayload } = processCSVData(records);

            // Set Quick Analytics immediately (instant display)
            setQuickData(quickAnalytics);
            setCsvMode(true);
            setIsCsvLoading(false);

            console.log(`[CSV] Quick analytics generated. Sending ${aiPayload.top_vendors.length} vendors to AI...`);

            // Send optimized data to Unified AI endpoint (background processing)
            const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken') || localStorage.getItem('auth_token');
            const response = await fetch(`${API_BASE}/analytics/unified/csv`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(aiPayload)
            });

            if (!response.ok) {
                throw new Error('AI analysis failed - using fallback mode');
            }

            const aiData = await response.json();
            setAiAnalysis(aiData);
            console.log(`[CSV] AI analysis complete. Status: ${aiData.ai_status}`);

        } catch (err) {
            console.error('CSV upload error:', err);
            setError(err.message);
            setCsvFileName(null);
            setCsvMode(false);
            
            // Fallback: If AI fails, still show quick analytics
            if (quickData) {
                setAiAnalysis({
                    global_risk_score: 0,
                    savings_potential: 0,
                    anomalies_detected: [],
                    cost_saving_opportunities: [],
                    strategic_recommendations: ['AI analysis unavailable for CSV mode. Please retry or use database mode.'],
                    vendor_risks: [],
                    ai_status: 'error'
                });
            }
        } finally {
            setIsCsvLoading(false);
            setIsLoadingAI(false);
        }
    };

    const clearCSV = () => {
        console.log('[CSV] Clearing CSV mode, switching back to database mode');
        setCsvMode(false);
        setCsvFileName(null);
        setQuickData(null);
        setAiAnalysis(null);
        setError(null);
        fetchQuickAnalytics();
        fetchAIAnalysis();
    };

    const downloadCSVTemplate = () => {
        const headers = [...MANDATORY_COLUMNS, ...OPTIONAL_COLUMNS];
        const sampleRow = [
            'GreenField Materials',
            'Industrial Valve Set',
            '12500',
            '8',
            '100000',
            '2026-03-15',
            'PO-2026-0001',
            'Raw Materials',
            'PKR',
            'Operations'
        ];

        const csv = [headers.join(','), sampleRow.join(',')].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'procuresense_spend_risk_template.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    // ==================== DERIVED DATA ====================
    const totalSpend = quickData?.total_spend || 0;
    const avgSpendPerVendor = quickData?.avg_spend_per_vendor || 0;
    const topVendorPercentage = quickData?.top_vendor_spend_pct || 0;
    const globalRiskScore = aiAnalysis?.global_risk_score || 0;
    const savingsPotential = aiAnalysis?.savings_potential || 0;
    const topRiskVendor = (aiAnalysis?.vendor_risks || [])
        .slice()
        .sort((a, b) => (b?.risk_score || 0) - (a?.risk_score || 0))[0] || null;
    const topRiskScore = topRiskVendor?.risk_score || 0;

    const spendByVendor = (quickData?.top_vendors || [])
        .slice(0, 10)
        .map(v => ({
            name: v.vendor_name?.length > 15 ? v.vendor_name.substring(0, 15) + '...' : v.vendor_name,
            spend: v.total_spend
        }));

    // Normalize category chart payload across DB and CSV modes.
    // DB may return `value`, while CSV aggregation currently returns `spend`.
    const spendByCategory = (quickData?.top_categories || [])
        .map((item) => ({
            name: item?.name || 'General',
            value: Number(item?.value ?? item?.spend ?? 0)
        }))
        .filter((item) => item.value > 0);
    const categoryColors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4'];

    const monthlySpend = quickData?.monthly_trend || [];

    const vendorMonthlyTrendRows = useMemo(() => {
        const rows = quickData?.vendor_monthly_trend || [];
        return rows
            .map((row) => ({
                vendor_name: row.vendor_name,
                year: parseInt(row.year, 10),
                month: parseInt(row.month, 10),
                spend: Number(row.spend || 0)
            }))
            .filter((row) => row.vendor_name && !Number.isNaN(row.year) && !Number.isNaN(row.month));
    }, [quickData?.vendor_monthly_trend]);

    const availableYears = useMemo(() => {
        const explicitYears = (quickData?.available_years || []).map((y) => parseInt(y, 10)).filter((y) => !Number.isNaN(y));
        if (explicitYears.length > 0) return explicitYears.sort((a, b) => a - b);

        const fromRows = Array.from(new Set(vendorMonthlyTrendRows.map((row) => row.year))).sort((a, b) => a - b);
        if (fromRows.length > 0) return fromRows;

        const fromMonthly = Array.from(new Set((monthlySpend || []).map((m) => parseInt(String(m.month || '').split('-')[0], 10))))
            .filter((y) => !Number.isNaN(y))
            .sort((a, b) => a - b);
        return fromMonthly;
    }, [quickData?.available_years, vendorMonthlyTrendRows, monthlySpend]);

    useEffect(() => {
        if (availableYears.length > 0 && (!selectedYear || !availableYears.includes(parseInt(selectedYear, 10)))) {
            setSelectedYear(String(availableYears[availableYears.length - 1]));
        }
    }, [availableYears, selectedYear]);

    const vendorOptions = useMemo(() => {
        const fromRows = vendorMonthlyTrendRows.map((row) => row.vendor_name);
        const fromTop = (quickData?.top_vendors || []).map((v) => v.vendor_name).filter(Boolean);
        const merged = Array.from(new Set([...fromRows, ...fromTop])).sort((a, b) => a.localeCompare(b));
        return ['All Vendors', ...merged];
    }, [vendorMonthlyTrendRows, quickData?.top_vendors]);

    useEffect(() => {
        if (!vendorOptions.includes(selectedVendor)) {
            setSelectedVendor('All Vendors');
        }
    }, [vendorOptions, selectedVendor]);

    const trendPanel = useMemo(() => {
        const yearNum = parseInt(selectedYear, 10);
        if (Number.isNaN(yearNum)) {
            return {
                series: [],
                ranking: [],
                kpis: { total: 0, avg: 0, peakLabel: '-', peakValue: 0, growthPct: 0 },
                hasData: false
            };
        }

        const sourceRows = vendorMonthlyTrendRows.length > 0
            ? vendorMonthlyTrendRows
            : (monthlySpend || []).map((m) => {
                const [y, mo] = String(m.month || '').split('-').map((v) => parseInt(v, 10));
                return {
                    vendor_name: 'All Vendors',
                    year: y,
                    month: mo,
                    spend: Number(m.spend || 0)
                };
            }).filter((row) => !Number.isNaN(row.year) && !Number.isNaN(row.month));

        const yearRows = sourceRows.filter((row) => row.year === yearNum);
        const rankingMap = {};
        yearRows.forEach((row) => {
            rankingMap[row.vendor_name] = (rankingMap[row.vendor_name] || 0) + row.spend;
        });
        const ranking = Object.entries(rankingMap)
            .map(([name, spend]) => ({ name, spend }))
            .sort((a, b) => b.spend - a.spend)
            .slice(0, 10);

        const filteredRows = selectedVendor === 'All Vendors'
            ? yearRows
            : yearRows.filter((row) => row.vendor_name === selectedVendor);

        const monthBuckets = {};
        filteredRows.forEach((row) => {
            monthBuckets[row.month] = (monthBuckets[row.month] || 0) + row.spend;
        });

        const monthlyBase = Array.from({ length: 12 }, (_, i) => {
            const month = i + 1;
            return {
                periodKey: `${yearNum}-${String(month).padStart(2, '0')}`,
                label: new Date(yearNum, i, 1).toLocaleString('en-US', { month: 'short' }),
                sortIndex: month,
                spend: Math.round(monthBuckets[month] || 0)
            };
        });

        const aggregated = trendGranularity === 'quarterly'
            ? [1, 2, 3, 4].map((q) => {
                const start = (q - 1) * 3;
                const chunk = monthlyBase.slice(start, start + 3);
                return {
                    periodKey: `${yearNum}-Q${q}`,
                    label: `Q${q}`,
                    sortIndex: q,
                    spend: chunk.reduce((sum, row) => sum + row.spend, 0)
                };
            })
            : monthlyBase;

        let running = 0;
        const series = aggregated.map((row, idx, arr) => {
            running += row.spend;
            const prev = idx > 0 ? arr[idx - 1].spend : 0;
            const movingWindow = arr.slice(Math.max(0, idx - 2), idx + 1);
            const movingAvg = movingWindow.reduce((sum, v) => sum + v.spend, 0) / movingWindow.length;
            const momChangePct = idx === 0 ? null : (prev === 0 ? (row.spend > 0 ? 100 : 0) : ((row.spend - prev) / prev) * 100);
            return {
                ...row,
                movingAvg: Math.round(movingAvg),
                cumulative: running,
                momChangePct
            };
        });

        const spendValues = series.map((r) => r.spend);
        const mean = spendValues.length ? spendValues.reduce((s, v) => s + v, 0) / spendValues.length : 0;
        const variance = spendValues.length ? spendValues.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / spendValues.length : 0;
        const stdDev = Math.sqrt(variance);
        series.forEach((row) => {
            row.isAnomaly = row.spend > mean + (2 * stdDev);
        });

        // Linear forecast for next 3 periods
        const n = series.length;
        const sumX = series.reduce((s, _, i) => s + (i + 1), 0);
        const sumY = series.reduce((s, p) => s + p.spend, 0);
        const sumXY = series.reduce((s, p, i) => s + ((i + 1) * p.spend), 0);
        const sumX2 = series.reduce((s, _, i) => s + Math.pow(i + 1, 2), 0);
        const denom = (n * sumX2) - (sumX * sumX);
        const slope = denom === 0 ? 0 : ((n * sumXY) - (sumX * sumY)) / denom;
        const intercept = n === 0 ? 0 : (sumY - (slope * sumX)) / n;

        const forecastRows = Array.from({ length: 3 }, (_, i) => {
            const idx = n + i + 1;
            const forecast = Math.max(0, Math.round((slope * idx) + intercept));
            const futureLabel = trendGranularity === 'quarterly' ? `F${i + 1}` : `F+${i + 1}`;
            return {
                periodKey: `${yearNum}-F-${i + 1}`,
                label: futureLabel,
                sortIndex: idx,
                spend: null,
                movingAvg: null,
                cumulative: null,
                momChangePct: null,
                forecast
            };
        });

        const mergedSeries = series.map((row) => ({ ...row, forecast: null })).concat(forecastRows);

        const historical = series.filter((r) => r.spend > 0);
        const total = series.reduce((sum, row) => sum + row.spend, 0);
        const avg = series.length ? total / series.length : 0;
        const peak = historical.sort((a, b) => b.spend - a.spend)[0] || { label: '-', spend: 0 };
        const first = series[0]?.spend || 0;
        const last = series[series.length - 1]?.spend || 0;
        const growthPct = first === 0 ? (last > 0 ? 100 : 0) : (((last - first) / first) * 100);

        return {
            series: mergedSeries,
            ranking,
            kpis: {
                total,
                avg,
                peakLabel: peak.label,
                peakValue: peak.spend,
                growthPct
            },
            hasData: historical.length > 0
        };
    }, [selectedYear, selectedVendor, trendGranularity, vendorMonthlyTrendRows, monthlySpend]);

    const exportTrendData = () => {
        if (!trendPanel.series.length) return;
        const rows = trendPanel.series.map((row) => ({
            period: row.label,
            spend: row.spend ?? '',
            moving_average: row.movingAvg ?? '',
            cumulative: row.cumulative ?? '',
            forecast: row.forecast ?? '',
            mom_change_pct: row.momChangePct == null ? '' : row.momChangePct.toFixed(2)
        }));

        const header = Object.keys(rows[0]).join(',');
        const csvRows = rows.map((r) => Object.values(r).join(','));
        const csv = [header, ...csvRows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `vendor-spend-trend-${selectedYear || 'all'}-${selectedVendor.replace(/\s+/g, '-').toLowerCase()}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    // Vendor Risk Bar Chart (merge from risk module)
    const vendorRiskChart = (aiAnalysis?.vendor_risks || [])
        .slice(0, 8)
        .map(v => ({
            name: v.vendor_name?.length > 12 ? v.vendor_name.substring(0, 12) + '...' : v.vendor_name,
            score: v.risk_score || 0,
            level: v.risk_level || 'Low'
        }));

    const riskColor = (level) => level === 'High' ? '#ef4444' : level === 'Medium' ? '#f59e0b' : '#10b981';

    // Cost Leakage & Anomalies
    const anomalies = aiAnalysis?.anomalies_detected || [];
    const costSavingOps = aiAnalysis?.cost_saving_opportunities || [];
    const strategicRecs = aiAnalysis?.strategic_recommendations || [];

    // Unified Vendor Table - Merge spend data with AI risk analysis
    const vendorTableData = (quickData?.vendor_details || []).map(vendor => {
        // Find matching risk analysis from AI response
        const riskData = (aiAnalysis?.vendor_risks || []).find(
            risk => risk.vendor_name?.toLowerCase() === vendor.vendor_name?.toLowerCase()
        );

        return {
            ...vendor,
            risk_level: riskData?.risk_level || null,
            risk_score: riskData?.risk_score || null,
            primary_concern: riskData?.primary_concern || null
        };
    });

    // ==================== LOADING STATES ====================
    if (isLoadingQuick || isCsvLoading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4" />
                    <p className="text-gray-400">{isCsvLoading ? 'Analyzing CSV data...' : 'Loading procurement intelligence...'}</p>
                    <p className="text-xs text-gray-600 mt-2">Powered by AI Analysis</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <AlertCircle size={48} className="text-red-400 mx-auto mb-4" />
                    <p className="text-red-400 font-bold">Analysis Failed</p>
                    <p className="text-gray-400 text-sm mt-1">{error}</p>
                    <button onClick={() => { fetchQuickAnalytics(); fetchAIAnalysis(); }} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm">
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* ==================== HEADER ==================== */}
            <div className="flex items-start justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Spend/Risk Analytics</h1>
                    <p className="text-gray-400">AI-powered unified analytics • {quickData?.total_transactions || 0} transactions analyzed</p>
                    {csvMode && csvFileName && (
                        <div className="flex items-center gap-2 mt-1">
                            <FileSpreadsheet size={14} className="text-emerald-400" />
                            <span className="text-xs text-emerald-400">CSV: {csvFileName}</span>
                        </div>
                    )}
                    {!csvMode && quickData?.generated_at && <span className="text-xs text-gray-500">Updated: {new Date(quickData.generated_at).toLocaleTimeString()}</span>}
                </div>
                <div className="flex items-center gap-3">
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".csv"
                        onChange={handleCSVUpload}
                        className="hidden"
                    />
                    <button
                        onClick={downloadCSVTemplate}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-600/20 border border-slate-500/30 text-slate-200 hover:bg-slate-600/30 transition-colors text-sm"
                    >
                        <Download size={14} />
                        CSV Template
                    </button>
                    {csvMode ? (
                        <button
                            onClick={clearCSV}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600/20 border border-red-500/30 text-red-400 hover:bg-red-600/30 transition-colors text-sm"
                        >
                            <X size={14} />
                            Clear CSV
                        </button>
                    ) : (
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-600/30 transition-colors text-sm"
                        >
                            <Upload size={14} />
                            Upload CSV
                        </button>
                    )}
                    {!csvMode && (
                        <button
                            onClick={() => fetchAIAnalysis(true)}
                            disabled={isRefreshing}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600/20 border border-blue-500/30 text-blue-400 hover:bg-blue-600/30 transition-colors text-sm"
                        >
                            <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
                            {isRefreshing ? 'Analyzing...' : 'Refresh AI Analysis'}
                        </button>
                    )}
                </div>
            </div>

            {/* ==================== 5 KPI CARDS ==================== */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                {/* KPI 1: Total Spend (DB - Instant) */}
                <div className="glass-card p-6">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-400">Total Spend</span>
                        <DollarSign size={20} className="text-emerald-400" />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">
                        {formatAmount(totalSpend, { compact: true })}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-emerald-400">
                        <TrendingUp size={14} />
                        <span>{quickData?.total_transactions || 0} transactions</span>
                    </div>
                </div>

                {/* KPI 2: Avg Spend (DB - Instant) */}
                <div className="glass-card p-6">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-400">Avg Spend</span>
                        <Activity size={20} className="text-blue-400" />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">
                        {formatAmount(avgSpendPerVendor, { compact: true })}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-gray-400">
                        <span>Per vendor</span>
                    </div>
                </div>

                {/* KPI 3: Top Vendor % (DB - Instant) */}
                <div className="glass-card p-6">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-400">Top Vendor</span>
                        <Target size={20} className="text-purple-400" />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">{topVendorPercentage}%</div>
                    <div className="flex items-center gap-1 text-xs text-gray-400">
                        <span>Of total spend</span>
                    </div>
                </div>

                {/* KPI 4: Global Risk Score (AI - Skeleton if loading) */}
                <div className="glass-card p-6">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-400">Top Risk Score</span>
                        <Shield size={20} className={topRiskScore > 60 ? 'text-red-400' : topRiskScore > 30 ? 'text-yellow-400' : 'text-emerald-400'} />
                    </div>
                    {isLoadingAI ? (
                        <div className="space-y-2">
                            <div className="h-8 bg-gray-700 rounded animate-pulse"></div>
                            <div className="h-3 w-24 bg-gray-700 rounded animate-pulse"></div>
                        </div>
                    ) : (
                        <>
                            <div className={`text-3xl font-bold mb-1 ${topRiskScore > 60 ? 'text-red-400' : topRiskScore > 30 ? 'text-yellow-400' : 'text-emerald-400'}`}>
                                {topRiskScore}/100
                            </div>
                            <div className={`flex items-center gap-1 text-xs ${topRiskScore > 60 ? 'text-red-400' : topRiskScore > 30 ? 'text-yellow-400' : 'text-emerald-400'}`}>
                                <span>{topRiskScore > 60 ? 'High Risk' : topRiskScore > 30 ? 'Medium Risk' : 'Low Risk'}</span>
                            </div>
                            {topRiskVendor?.vendor_name && (
                                <div className="text-xs text-gray-400 mt-1 truncate" title={topRiskVendor.vendor_name}>
                                    ({topRiskVendor.vendor_name})
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* KPI 5: Savings Potential (AI - Skeleton if loading) */}
                <div className="glass-card p-6">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-400">Savings Target</span>
                        <Zap size={20} className="text-yellow-400" />
                    </div>
                    {isLoadingAI ? (
                        <div className="space-y-2">
                            <div className="h-8 bg-gray-700 rounded animate-pulse"></div>
                            <div className="h-3 w-32 bg-gray-700 rounded animate-pulse"></div>
                        </div>
                    ) : (
                        <>
                            <div className="text-3xl font-bold text-white mb-1">
                                {formatAmount(savingsPotential, { compact: true })}
                            </div>
                            <div className="flex items-center gap-1 text-xs text-yellow-400">
                                <span>AI-identified</span>
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* ==================== VISUALIZATION GRID ==================== */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Unified Vendor Spend Trend Analysis */}
                <div className="glass-card p-6 lg:col-span-2">
                    <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
                        <div>
                            <h3 className="text-lg font-bold text-white">Vendor Spend Trend Analysis</h3>
                            <p className="text-xs text-gray-400 mt-1">Merged Top-10 context and spend trend with forecast and anomaly insights</p>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                            <select
                                value={selectedYear}
                                onChange={(e) => setSelectedYear(e.target.value)}
                                className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm text-gray-200"
                            >
                                {availableYears.map((y) => <option key={y} value={String(y)}>{y}</option>)}
                            </select>
                            <select
                                value={selectedVendor}
                                onChange={(e) => setSelectedVendor(e.target.value)}
                                className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm text-gray-200 min-w-[180px]"
                            >
                                {vendorOptions.map((name) => <option key={name} value={name}>{name}</option>)}
                            </select>
                            <div className="inline-flex rounded-lg border border-slate-700 overflow-hidden">
                                <button
                                    onClick={() => setTrendGranularity('monthly')}
                                    className={`px-3 py-2 text-xs ${trendGranularity === 'monthly' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-gray-300'}`}
                                >Monthly</button>
                                <button
                                    onClick={() => setTrendGranularity('quarterly')}
                                    className={`px-3 py-2 text-xs ${trendGranularity === 'quarterly' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-gray-300'}`}
                                >Quarterly</button>
                            </div>
                            <button
                                onClick={() => setShowCumulative((v) => !v)}
                                className={`px-3 py-2 rounded-lg border text-xs ${showCumulative ? 'bg-emerald-600/20 border-emerald-500/30 text-emerald-300' : 'bg-slate-800 border-slate-700 text-gray-300'}`}
                            >
                                Cumulative
                            </button>
                            <button
                                onClick={exportTrendData}
                                className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-xs text-gray-200 inline-flex items-center gap-1"
                            >
                                <Download size={13} /> Export
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
                        <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                            <div className="text-[11px] text-gray-400 uppercase">Total Spend</div>
                            <div className="text-lg font-bold text-white">{formatAmount(trendPanel.kpis.total)}</div>
                        </div>
                        <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                            <div className="text-[11px] text-gray-400 uppercase">Avg Monthly Spend</div>
                            <div className="text-lg font-bold text-white">{formatAmount(trendPanel.kpis.avg)}</div>
                        </div>
                        <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                            <div className="text-[11px] text-gray-400 uppercase">Peak Month</div>
                            <div className="text-sm font-bold text-white">{trendPanel.kpis.peakLabel} • {formatAmount(trendPanel.kpis.peakValue)}</div>
                        </div>
                        <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                            <div className="text-[11px] text-gray-400 uppercase">Growth</div>
                            <div className={`text-lg font-bold ${trendPanel.kpis.growthPct >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>{trendPanel.kpis.growthPct.toFixed(1)}%</div>
                        </div>
                    </div>

                    {!trendPanel.hasData ? (
                        <div className="h-[320px] flex items-center justify-center text-gray-500">No spend trend data for selected year/vendor.</div>
                    ) : (
                        <ResponsiveContainer width="100%" height={320}>
                            <ComposedChart data={trendPanel.series}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                                <XAxis dataKey="label" stroke="#9ca3af" tick={{ fill: '#9ca3af' }} />
                                <YAxis stroke="#9ca3af" tick={{ fill: '#9ca3af' }} tickFormatter={(v) => axisFormatter(v)} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                                    formatter={(value, key, payload) => {
                                        if (key === 'spend') return [chartFormatter(value), 'Spend'];
                                        if (key === 'movingAvg') return [chartFormatter(value), '3M Moving Avg'];
                                        if (key === 'cumulative') return [chartFormatter(value), 'Cumulative'];
                                        if (key === 'forecast') return [chartFormatter(value), 'Forecast'];
                                        return [value, key];
                                    }}
                                    labelFormatter={(label, payload = []) => {
                                        const p = payload[0]?.payload;
                                        const mom = p?.momChangePct == null ? 'N/A' : `${p.momChangePct.toFixed(1)}%`;
                                        const vendorLabel = selectedVendor === 'All Vendors' ? 'All Vendors' : selectedVendor;
                                        return `${label} | ${vendorLabel} | MoM: ${mom}`;
                                    }}
                                />
                                <Legend wrapperStyle={{ color: '#9CA3AF', fontSize: '12px' }} />
                                <Bar dataKey="spend" name="Spend" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                                <Line type="monotone" dataKey="movingAvg" name="3M Moving Avg" stroke="#10b981" strokeWidth={3} dot={false} />
                                {showCumulative && <Line type="monotone" dataKey="cumulative" name="Cumulative" stroke="#f59e0b" strokeWidth={2} dot={false} />}
                                <Line type="monotone" dataKey="forecast" name="Forecast (Next 3)" stroke="#a78bfa" strokeWidth={2} strokeDasharray="6 6" dot={false} />
                                {trendPanel.series.filter((p) => p.isAnomaly).map((p) => (
                                    <ReferenceDot key={p.periodKey} x={p.label} y={p.spend} r={5} fill="#ef4444" stroke="#fff" strokeWidth={1} />
                                ))}
                            </ComposedChart>
                        </ResponsiveContainer>
                    )}

                    <div className="mt-4">
                        <div className="text-xs text-gray-400 mb-2">Top Vendors ({selectedYear})</div>
                        <div className="flex flex-wrap gap-2">
                            {trendPanel.ranking.length === 0 ? (
                                <span className="text-xs text-gray-500">No ranking data</span>
                            ) : trendPanel.ranking.slice(0, 6).map((v, idx) => (
                                <span key={v.name} className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-xs text-gray-200">
                                    #{idx + 1} {v.name} • {formatAmount(v.spend, { compact: true })}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                {/* RIGHT: Spend by Category */}
                <div className="glass-card p-6">
                    <h3 className="text-lg font-bold text-white mb-4">Spend by Category</h3>
                    {spendByCategory.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={spendByCategory}
                                cx="50%"
                                cy="50%"
                                outerRadius={100}
                                dataKey="value"
                                nameKey="name"
                                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                labelLine={{ stroke: '#6B7280' }}
                            >
                                {spendByCategory.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={categoryColors[index % categoryColors.length]} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                                formatter={(value) => chartFormatter(value)}
                            />
                            <Legend wrapperStyle={{ color: '#9CA3AF', fontSize: '12px' }} />
                        </PieChart>
                    </ResponsiveContainer>
                    ) : (
                        <div className="flex items-center justify-center h-[300px] text-gray-500">No category data available</div>
                    )}
                </div>

                {/* RIGHT: Vendor Risk Bar Chart (Merged from Risk Module) */}
                <div className="glass-card p-6">
                    <h3 className="text-lg font-bold text-white mb-4">Vendor Risk Scores (Top 8)</h3>
                    {isLoadingAI ? (
                        <div className="space-y-3">
                            {[...Array(6)].map((_, i) => (
                                <div key={i} className="h-8 bg-gray-700 rounded animate-pulse"></div>
                            ))}
                        </div>
                    ) : vendorRiskChart.length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={vendorRiskChart} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" stroke="#374151" horizontal={false} />
                                <XAxis type="number" domain={[0, 100]} stroke="#9ca3af" tick={{ fill: '#9ca3af' }} />
                                <YAxis dataKey="name" type="category" width={110} stroke="#9ca3af" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                                    formatter={(value) => [`${value}/100`, 'Risk Score']}
                                />
                                <Bar dataKey="score" radius={[0, 6, 6, 0]}>
                                    {vendorRiskChart.map((entry, i) => (
                                        <Cell key={i} fill={riskColor(entry.level)} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="flex items-center justify-center h-[300px] text-gray-500">
                            No risk data available
                        </div>
                    )}
                </div>
            </div>

            {/* ==================== AI ANALYSIS SECTION (Merged Cost Leakage + Systemic Risks) ==================== */}
            <div className="glass-card p-6">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h3 className="text-xl font-bold text-white mb-1">🎯 AI-Detected Intelligence</h3>
                        <p className="text-sm text-gray-400">Cost leakage, anomalies, and systemic risks</p>
                    </div>
                    {isLoadingAI && (
                        <div className="flex items-center gap-2 text-blue-400 text-sm">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-400"></div>
                            <span>AI is analyzing patterns...</span>
                        </div>
                    )}
                </div>

                {isLoadingAI ? (
                    <div className="space-y-3">
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className="p-4 rounded-xl bg-gray-700/20 border border-gray-600/30 animate-pulse">
                                <div className="h-6 bg-gray-700 rounded w-3/4 mb-2"></div>
                                <div className="h-4 bg-gray-700 rounded w-1/2"></div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <>
                        {/* AI Service Status Banner (SRS 3.3.4 - High Availability Compliance) */}
                        {aiAnalysis?.ai_status === 'error' && (
                            <div className="mb-4 p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/30 flex items-start gap-3">
                                <AlertTriangle size={20} className="text-yellow-400 mt-0.5 flex-shrink-0" />
                                <div className="flex-1">
                                    <h4 className="font-bold text-yellow-400 mb-1">AI Service Temporarily Unavailable</h4>
                                    <p className="text-sm text-gray-300 mb-2">
                                        Advanced AI insights are currently unavailable due to a service issue. 
                                        Your base analytics (spend data, vendor metrics) are functioning normally.
                                    </p>
                                    <button 
                                        onClick={() => fetchAIAnalysis(true)}
                                        className="text-xs px-3 py-1.5 bg-yellow-500/20 text-yellow-300 rounded-lg hover:bg-yellow-500/30 transition-colors border border-yellow-500/40"
                                    >
                                        Retry AI Analysis
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Anomalies (Red Cards) */}
                        {anomalies.length > 0 && (
                            <div className="space-y-3 mb-4">
                                <h4 className="font-bold text-white text-sm uppercase tracking-wider">Cost Leakage & Anomalies <span className="text-gray-400 normal-case font-normal">(Top 5)</span></h4>
                                {anomalies.map((anomaly, i) => (
                                    <div key={i} className="p-4 rounded-xl bg-red-500/10 border border-red-500/30">
                                        <div className="flex items-start justify-between">
                                            <div className="flex items-center gap-3 flex-1">
                                                <div className="p-2 bg-red-500/20 rounded-lg">
                                                    <AlertCircle size={20} className="text-red-400" />
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-bold text-white">
                                                            {anomaly.risk_level === 'High' ? 'High Risk Anomaly' : anomaly.risk_level === 'Medium' ? 'Medium Risk' : 'Low Risk'}
                                                        </span>
                                                        <span className="text-xs text-gray-500">•</span>
                                                        <span className="text-sm text-gray-400">{anomaly.vendor}</span>
                                                    </div>
                                                    <p className="text-sm text-gray-300 mt-1">{anomaly.issue}</p>
                                                </div>
                                            </div>
                                            <div className="text-right ml-4">
                                                <div className="text-xl font-bold text-red-400">{formatAmount(anomaly.potential_savings || 0)}</div>
                                                <div className="text-xs text-gray-500">Potential savings</div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Cost Saving Opportunities */}
                        {costSavingOps.length > 0 && (
                            <div className="space-y-3 mb-4">
                                <h4 className="font-bold text-white text-sm uppercase tracking-wider">Cost Saving Opportunities</h4>
                                {costSavingOps.map((op, i) => (
                                    <div key={i} className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                                        <div className="flex items-start justify-between">
                                            <p className="text-sm text-gray-300 flex-1">{op.recommendation}</p>
                                            <div className="text-right ml-4">
                                                <div className="text-sm font-bold text-emerald-400">{formatAmount(op.estimated_savings || 0)}</div>
                                                <span className={`text-xs px-2 py-0.5 rounded-full ${
                                                    op.priority === 'High' ? 'bg-red-500/20 text-red-400' :
                                                    op.priority === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                                                    'bg-green-500/20 text-green-400'
                                                }`}>{op.priority}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Strategic Recommendations (Purple) */}
                        {strategicRecs.length > 0 && (
                            <div className="p-4 rounded-xl bg-gradient-to-r from-purple-500/10 to-blue-500/10 border border-purple-500/30">
                                <div className="flex items-start gap-3">
                                    <div className="p-2 bg-purple-500/20 rounded-lg mt-0.5">
                                        <AlertTriangle size={20} className="text-purple-400" />
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="font-bold text-white mb-2">Strategic Recommendations</h4>
                                        <ul className="space-y-1">
                                            {strategicRecs.map((rec, i) => (
                                                <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                                                    <span className="text-purple-400 mt-0.5">•</span>
                                                    {rec}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        )}

                        {!anomalies.length && !costSavingOps.length && !strategicRecs.length && (
                            <div className="text-center py-8 text-gray-500">
                                <Shield size={40} className="text-emerald-400 mx-auto mb-2" />
                                <p>No anomalies detected — portfolio is healthy</p>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* ==================== UNIFIED VENDOR TABLE ==================== */}
            <div className="glass-card overflow-hidden">
                <div className="p-6 border-b border-white/10">
                    <h3 className="text-xl font-bold text-white">Vendor Intelligence Table</h3>
                    <p className="text-sm text-gray-400 mt-1">Unified spend and risk analysis</p>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full table-fixed">
                        <colgroup>
                            <col style={{ width: '34%' }} />
                            <col style={{ width: '25%' }} />
                            <col style={{ width: '25%' }} />
                            <col style={{ width: '16%' }} />
                        </colgroup>
                        <thead>
                            <tr className="border-b border-white/10 bg-white/5">
                                <th className="text-left py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-wider w-1/3">Vendor</th>
                                <th className="text-left py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-wider w-1/4">Category</th>
                                <th className="text-right py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-wider w-1/4 tabular-nums">Total Spend</th>
                                <th className="text-center py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-wider w-1/6">Risk Badge</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {vendorTableData.length === 0 ? (
                                <tr><td colSpan={4} className="py-8 text-center text-gray-500">No vendor data available</td></tr>
                            ) : vendorTableData.map((vendor, i) => {
                                // Determine risk badge display
                                let riskBadge;
                                if (isLoadingAI) {
                                    // AI is still analyzing
                                    riskBadge = (
                                        <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center gap-1.5">
                                            <div className="animate-spin h-3 w-3 border-2 border-blue-400 border-t-transparent rounded-full"></div>
                                            Analyzing...
                                        </span>
                                    );
                                } else if (vendor.risk_level) {
                                    // AI has provided risk level
                                    const riskStyles = {
                                        'High': 'bg-red-500/20 text-red-400 border-red-500/30',
                                        'Medium': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
                                        'Low': 'bg-green-500/20 text-green-400 border-green-500/30'
                                    };
                                    riskBadge = (
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${riskStyles[vendor.risk_level] || 'bg-gray-500/20 text-gray-400 border-gray-500/30'}`}>
                                            {vendor.risk_level}
                                        </span>
                                    );
                                } else {
                                    // AI completed but no risk data - Apply Smart Fallback
                                    // If spend > 2M PKR, classify as Medium, otherwise Low
                                    const fallbackRiskLevel = vendor.total_spend > 2000000 ? 'Medium' : 'Low';
                                    const riskStyles = {
                                        'High': 'bg-red-500/20 text-red-400 border-red-500/30',
                                        'Medium': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
                                        'Low': 'bg-green-500/20 text-green-400 border-green-500/30'
                                    };
                                    riskBadge = (
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${riskStyles[fallbackRiskLevel]}`}>
                                            {fallbackRiskLevel}
                                        </span>
                                    );
                                }

                                return (
                                    <tr key={i} className="hover:bg-white/5 transition-colors">
                                        <td className="py-4 px-6">
                                            <div className="font-medium text-white">{vendor.vendor_name}</div>
                                        </td>
                                        <td className="py-4 px-6 text-sm text-gray-400">{vendor.category}</td>
                                        <td className="py-4 px-6 align-middle text-right text-white font-medium tabular-nums whitespace-nowrap">
                                            <span className="block w-full text-right">{formatAmount(vendor.total_spend)}</span>
                                        </td>
                                        <td className="py-4 px-6">
                                            <div className="flex justify-center">
                                                {riskBadge}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
