import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { supabase } from '../database/supabase';
import { AnalysisResult } from '../api/deepseek';

export const AnalysisScreen = ({ navigation, route }: any) => {
  const { results, jobText } = route.params;
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        Alert.alert('Error', 'You must be logged in to save analyses');
        return;
      }

      // Extract job title and company from the job text (simple extraction)
      const lines = jobText.split('\n').filter(line => line.trim());
      const jobTitle = lines.find(line => 
        line.toLowerCase().includes('sales') || 
        line.toLowerCase().includes('representative') ||
        line.toLowerCase().includes('manager') ||
        line.length < 50
      ) || 'Unknown Position';

      const companyName = lines.find(line => 
        line.toLowerCase().includes('company') || 
        line.toLowerCase().includes('inc') ||
        line.toLowerCase().includes('llc')
      ) || 'Unknown Company';

      const { error } = await supabase.from('job_analyses').insert({
        user_id: user.id,
        job_title: jobTitle,
        company_name: companyName,
        job_text: jobText,
        red_flags: results.redFlags,
        severity_score: results.severityScore,
      });

      if (error) throw error;

      Alert.alert('Success', 'Analysis saved to history!');
      navigation.goBack();
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.scoreCard}>
          <Text style={styles.scoreLabel}>Severity Score</Text>
          <View style={styles.scoreBadge}>
            <Text style={styles.scoreText}>{results.severityScore}/10</Text>
          </View>
        </View>

        <Text style={styles.summary}>{results.summary}</Text>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Red Flags Detected</Text>

        {results.redFlags.map((flag: any, index: number) => (
          <View key={index} style={styles.flagCard}>
            <View style={styles.flagHeader}>
              <Text style={styles.flagCategory}>{flag.category}</Text>
              <View style={[
                styles.severityBadge,
                flag.severity === 'Critical' && styles.critical,
                flag.severity === 'High' && styles.high,
                flag.severity === 'Medium' && styles.medium,
                flag.severity === 'Low' && styles.low,
              ]}>
                <Text style={styles.severityText}>{flag.severity}</Text>
              </View>
            </View>
            <Text style={styles.flagDesc}>{flag.description}</Text>
            <Text style={styles.flagExp}>{flag.explanation}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.saveButton, saving && styles.buttonDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.buttonText}>Save to History</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Back to Home</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  scoreCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  scoreLabel: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 10,
  },
  scoreBadge: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 16,
  },
  scoreText: {
    fontSize: 32,
    fontWeight: '700',
    color: '#DC2626',
  },
  summary: {
    fontSize: 16,
    color: '#1A1A1A',
    lineHeight: 24,
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 15,
  },
  flagCard: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#EF4444',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  flagHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  flagCategory: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  severityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  critical: {
    backgroundColor: '#DC2626',
  },
  high: {
    backgroundColor: '#F59E0B',
  },
  medium: {
    backgroundColor: '#FCD34D',
  },
  low: {
    backgroundColor: '#10B981',
  },
  severityText: {
    fontSize: 11,
    fontWeight: '700',
    color: 'white',
  },
  flagDesc: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 5,
  },
  flagExp: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
  },
  buttonContainer: {
    padding: 20,
    gap: 15,
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  saveButton: {
    backgroundColor: '#4F46E5',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  backButton: {
    backgroundColor: 'white',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#4F46E5',
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
  },
  backButtonText: {
    color: '#4F46E5',
    fontSize: 18,
    fontWeight: '700',
  },
  buttonDisabled: {
    backgroundColor: '#9CA3AF',
    shadowOpacity: 0.1,
  },
});
