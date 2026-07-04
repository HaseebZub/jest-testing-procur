import { useState, useEffect } from 'react';

export const useRiskMonitor = (vendors = [], thresholds = {}) => {
    const [alerts, setAlerts] = useState([]);
    const [isMonitoring, setIsMonitoring] = useState(false);

    // Default thresholds
    const defaultThresholds = {
        riskScoreIncrease: 10, // Alert if risk increases by 10+ points
        highRiskLevel: 70,      // Alert if risk goes above 70
        deliveryDelayDays: 3,   // Alert if delivery delayed by 3+ days
        qualityDropPercent: 15, // Alert if quality drops by 15+%
        ...thresholds
    };

    // Simulate risk monitoring
    useEffect(() => {
        if (!isMonitoring) return;

        const checkInterval = setInterval(() => {
            vendors.forEach(vendor => {
                checkRiskChanges(vendor);
            });
        }, 60000); // Check every minute in production

        return () => clearInterval(checkInterval);
    }, [isMonitoring, vendors]);

    const checkRiskChanges = (vendor) => {
        const newAlerts = [];

        // Check if risk score increased significantly
        if (vendor.riskChange >= defaultThresholds.riskScoreIncrease) {
            newAlerts.push({
                id: `risk-${vendor.id}-${Date.now()}`,
                vendorId: vendor.id,
                vendorName: vendor.name,
                type: 'risk_increase',
                severity: 'high',
                message: `Risk score increased by ${vendor.riskChange} points`,
                currentValue: vendor.riskScore,
                threshold: defaultThresholds.riskScoreIncrease,
                timestamp: new Date().toISOString(),
                action: 'Review vendor immediately'
            });
        }

        // Check if vendor is now high-risk
        if (vendor.riskScore >= defaultThresholds.highRiskLevel && !vendor.wasHighRisk) {
            newAlerts.push({
                id: `highrisk-${vendor.id}-${Date.now()}`,
                vendorId: vendor.id,
                vendorName: vendor.name,
                type: 'high_risk',
                severity: 'critical',
                message: `Vendor entered high-risk category (${vendor.riskScore}%)`,
                currentValue: vendor.riskScore,
                threshold: defaultThresholds.highRiskLevel,
                timestamp: new Date().toISOString(),
                action: 'Consider alternative vendors'
            });
        }

        // Check delivery performance
        if (vendor.avgDeliveryDelay >= defaultThresholds.deliveryDelayDays) {
            newAlerts.push({
                id: `delivery-${vendor.id}-${Date.now()}`,
                vendorId: vendor.id,
                vendorName: vendor.name,
                type: 'delivery_delay',
                severity: 'medium',
                message: `Average delivery delay: ${vendor.avgDeliveryDelay} days`,
                currentValue: vendor.avgDeliveryDelay,
                threshold: defaultThresholds.deliveryDelayDays,
                timestamp: new Date().toISOString(),
                action: 'Discuss with vendor'
            });
        }

        // Check quality drop
        if (vendor.qualityDrop >= defaultThresholds.qualityDropPercent) {
            newAlerts.push({
                id: `quality-${vendor.id}-${Date.now()}`,
                vendorId: vendor.id,
                vendorName: vendor.name,
                type: 'quality_drop',
                severity: 'high',
                message: `Quality score dropped by ${vendor.qualityDrop}%`,
                currentValue: vendor.currentQuality,
                threshold: defaultThresholds.qualityDropPercent,
                timestamp: new Date().toISOString(),
                action: 'Quality audit required'
            });
        }

        if (newAlerts.length > 0) {
            setAlerts(prev => [...prev, ...newAlerts]);
            // Trigger notifications here
            newAlerts.forEach(alert => {
                triggerNotification(alert);
            });
        }
    };

    const triggerNotification = (alert) => {
        // This would integrate with the notification system
        console.log('Risk Alert:', alert);

        // Could also trigger email, push notification, etc.
        if (alert.severity === 'critical') {
            // Send urgent notification
        }
    };

    const startMonitoring = () => {
        setIsMonitoring(true);
    };

    const stopMonitoring = () => {
        setIsMonitoring(false);
    };

    const clearAlert = (alertId) => {
        setAlerts(prev => prev.filter(a => a.id !== alertId));
    };

    const clearAllAlerts = () => {
        setAlerts([]);
    };

    const getAlertsByVendor = (vendorId) => {
        return alerts.filter(a => a.vendorId === vendorId);
    };

    const getAlertsBySeverity = (severity) => {
        return alerts.filter(a => a.severity === severity);
    };

    return {
        alerts,
        isMonitoring,
        startMonitoring,
        stopMonitoring,
        clearAlert,
        clearAllAlerts,
        getAlertsByVendor,
        getAlertsBySeverity,
        criticalAlerts: alerts.filter(a => a.severity === 'critical'),
        highAlerts: alerts.filter(a => a.severity === 'high'),
        mediumAlerts: alerts.filter(a => a.severity === 'medium')
    };
};
