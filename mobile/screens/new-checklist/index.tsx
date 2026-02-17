import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  StatusBar,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { styles } from './styles';

type SeverityLevel = 'ok' | 'leve' | 'moderado' | 'grave';

interface InspectionField {
  key: string;
  severity: SeverityLevel;
  description: string;
  imgUrl: string | null;
  isStandard: boolean;
}

const STANDARD_FIELDS = [
  'Porta Dianteira Direita',
  'Porta Dianteira Esquerda',
  'Porta Traseira Direita',
  'Porta Traseira Esquerda',
  'Capô',
  'Para-choque Dianteiro',
  'Para-choque Traseiro',
  'Porta-malas',
  'Teto',
  'Lateral Direita',
  'Lateral Esquerda',
];

const SEVERITY_OPTIONS: { key: SeverityLevel; label: string; color: string }[] = [
  { key: 'ok', label: 'OK', color: '#10b981' },
  { key: 'leve', label: 'Leve', color: '#f59e0b' },
  { key: 'moderado', label: 'Moderado', color: '#f97316' },
  { key: 'grave', label: 'Grave', color: '#ef4444' },
];

const TOTAL_STEPS = 3;

const NewChecklistScreen = () => {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);

  // Step 1 - Veículo & Cliente
  const [mainPhoto, setMainPhoto] = useState<string | null>(null);
  const [placa, setPlaca] = useState('');
  const [modelo, setModelo] = useState('');
  const [cor, setCor] = useState('');
  const [cliente, setCliente] = useState('');
  const [telefone, setTelefone] = useState('');
  const [km, setKm] = useState('');
  const [focusedInput, setFocusedInput] = useState<string | null>(null);

  // Step 2 - Inspeção
  const [fields, setFields] = useState<InspectionField[]>(
    STANDARD_FIELDS.map((name) => ({
      key: name,
      severity: 'ok' as SeverityLevel,
      description: '',
      imgUrl: null,
      isStandard: true,
    })),
  );

  const updateField = (index: number, updates: Partial<InspectionField>) => {
    setFields((prev) => prev.map((f, i) => (i === index ? { ...f, ...updates } : f)));
  };

  const addExtraField = () => {
    setFields((prev) => [
      ...prev,
      {
        key: '',
        severity: 'ok' as SeverityLevel,
        description: '',
        imgUrl: null,
        isStandard: false,
      },
    ]);
  };

  const removeExtraField = (index: number) => {
    setFields((prev) => prev.filter((_, i) => i !== index));
  };

  const handlePickPhoto = () => {
    // Placeholder - futura integração com expo-image-picker
    setMainPhoto('https://images.unsplash.com/photo-1617531653332-bd46c24f2068?w=800');
  };

  const handleFieldPhoto = (index: number) => {
    // Placeholder - futura integração com expo-image-picker
    updateField(index, {
      imgUrl: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=400',
    });
  };

  const handleNext = () => {
    if (currentStep === 1) {
      if (!placa.trim() || !modelo.trim() || !cliente.trim()) {
        Alert.alert('Campos obrigatórios', 'Preencha placa, modelo e nome do cliente.');
        return;
      }
    }
    if (currentStep < TOTAL_STEPS) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      router.back();
    }
  };

  const handleSave = () => {
    Alert.alert('Sucesso', 'Checklist salvo com sucesso!', [
      { text: 'OK', onPress: () => router.back() },
    ]);
  };

  const getSeverityColor = (severity: SeverityLevel): string => {
    return SEVERITY_OPTIONS.find((s) => s.key === severity)?.color || '#6b7280';
  };

  const getSeverityLabel = (severity: SeverityLevel): string => {
    return SEVERITY_OPTIONS.find((s) => s.key === severity)?.label || 'N/A';
  };

  const damagesCount = fields.filter((f) => f.severity !== 'ok').length;

  const stepTitles = ['Veículo & Cliente', 'Inspeção', 'Revisão'];

  // ────────────────────────────────────────────
  // Step 1: Veículo & Cliente
  // ────────────────────────────────────────────
  const renderStep1 = () => (
    <>
      <Text style={[styles.sectionLabel, styles.sectionLabelFirst]}>Foto do veículo</Text>
      <TouchableOpacity
        style={[styles.photoPicker, mainPhoto && styles.photoPickerFilled]}
        onPress={handlePickPhoto}
      >
        {mainPhoto ? (
          <>
            <Image source={{ uri: mainPhoto }} style={styles.photoPreview} resizeMode="cover" />
            <View style={styles.photoOverlay}>
              <Ionicons name="camera" size={32} color="#fff" />
            </View>
          </>
        ) : (
          <>
            <Ionicons name="camera-outline" size={40} color="#bbb" />
            <Text style={styles.photoPickerText}>Tirar foto ou escolher da galeria</Text>
          </>
        )}
      </TouchableOpacity>

      <Text style={styles.sectionLabel}>Dados do veículo</Text>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Placa *</Text>
        <TextInput
          style={[styles.input, focusedInput === 'placa' && styles.inputFocused]}
          placeholder="ABC-1234"
          placeholderTextColor="#ccc"
          value={placa}
          onChangeText={setPlaca}
          onFocus={() => setFocusedInput('placa')}
          onBlur={() => setFocusedInput(null)}
          autoCapitalize="characters"
        />
      </View>

      <View style={styles.inputRow}>
        <View style={[styles.inputGroup, styles.inputHalf]}>
          <Text style={styles.inputLabel}>Modelo *</Text>
          <TextInput
            style={[styles.input, focusedInput === 'modelo' && styles.inputFocused]}
            placeholder="Honda Civic"
            placeholderTextColor="#ccc"
            value={modelo}
            onChangeText={setModelo}
            onFocus={() => setFocusedInput('modelo')}
            onBlur={() => setFocusedInput(null)}
          />
        </View>
        <View style={[styles.inputGroup, styles.inputHalf]}>
          <Text style={styles.inputLabel}>Cor</Text>
          <TextInput
            style={[styles.input, focusedInput === 'cor' && styles.inputFocused]}
            placeholder="Preto"
            placeholderTextColor="#ccc"
            value={cor}
            onChangeText={setCor}
            onFocus={() => setFocusedInput('cor')}
            onBlur={() => setFocusedInput(null)}
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Quilometragem</Text>
        <TextInput
          style={[styles.input, focusedInput === 'km' && styles.inputFocused]}
          placeholder="45.320"
          placeholderTextColor="#ccc"
          value={km}
          onChangeText={setKm}
          onFocus={() => setFocusedInput('km')}
          onBlur={() => setFocusedInput(null)}
          keyboardType="numeric"
        />
      </View>

      <Text style={styles.sectionLabel}>Dados do cliente</Text>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Nome do cliente *</Text>
        <TextInput
          style={[styles.input, focusedInput === 'cliente' && styles.inputFocused]}
          placeholder="João Silva"
          placeholderTextColor="#ccc"
          value={cliente}
          onChangeText={setCliente}
          onFocus={() => setFocusedInput('cliente')}
          onBlur={() => setFocusedInput(null)}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Telefone</Text>
        <TextInput
          style={[styles.input, focusedInput === 'telefone' && styles.inputFocused]}
          placeholder="(11) 98765-4321"
          placeholderTextColor="#ccc"
          value={telefone}
          onChangeText={setTelefone}
          onFocus={() => setFocusedInput('telefone')}
          onBlur={() => setFocusedInput(null)}
          keyboardType="phone-pad"
        />
      </View>
    </>
  );

  // ────────────────────────────────────────────
  // Step 2: Inspeção
  // ────────────────────────────────────────────
  const renderStep2 = () => (
    <>
      <Text style={[styles.sectionLabel, styles.sectionLabelFirst]}>Campos padrão</Text>

      {fields.map((field, index) => (
        <View key={index} style={styles.inspectionCard}>
          <View style={styles.inspectionCardHeader}>
            {field.isStandard ? (
              <Text style={styles.inspectionCardTitle}>{field.key}</Text>
            ) : (
              <TextInput
                style={[styles.inspectionCardTitle, { flex: 1, padding: 0 }]}
                placeholder="Nome do campo"
                placeholderTextColor="#ccc"
                value={field.key}
                onChangeText={(text) => updateField(index, { key: text })}
              />
            )}
            {!field.isStandard && (
              <TouchableOpacity
                style={styles.inspectionCardExtra}
                onPress={() => removeExtraField(index)}
              >
                <Ionicons name="close-circle" size={20} color="#999" />
              </TouchableOpacity>
            )}
          </View>

          {/* Severity selector */}
          <View style={styles.severityRow}>
            {SEVERITY_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.key}
                style={[
                  styles.severityChip,
                  field.severity === opt.key && [
                    styles.severityChipActive,
                    {
                      backgroundColor: `${opt.color}15`,
                      borderColor: opt.color,
                    },
                  ],
                ]}
                onPress={() => updateField(index, { severity: opt.key })}
              >
                <Text
                  style={[
                    styles.severityChipText,
                    { color: field.severity === opt.key ? opt.color : '#999' },
                  ]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Description + Photo */}
          <View style={styles.fieldPhotoRow}>
            <TouchableOpacity
              style={styles.fieldPhotoBtn}
              onPress={() => handleFieldPhoto(index)}
            >
              {field.imgUrl ? (
                <Image
                  source={{ uri: field.imgUrl }}
                  style={styles.fieldPhotoPreview}
                  resizeMode="cover"
                />
              ) : (
                <Ionicons name="camera-outline" size={24} color="#999" />
              )}
            </TouchableOpacity>
            <TextInput
              style={styles.fieldInput}
              placeholder="Descrição (opcional)"
              placeholderTextColor="#ccc"
              value={field.description}
              onChangeText={(text) => updateField(index, { description: text })}
            />
          </View>
        </View>
      ))}

      {/* Separator before extra fields */}
      {fields.some((f) => !f.isStandard) && (
        <Text style={styles.sectionLabel}>Campos adicionais</Text>
      )}

      {/* Add extra field button */}
      <TouchableOpacity style={styles.addFieldBtn} onPress={addExtraField}>
        <Ionicons name="add-circle-outline" size={22} color="#666" />
        <Text style={styles.addFieldText}>Adicionar campo extra</Text>
      </TouchableOpacity>
    </>
  );

  // ────────────────────────────────────────────
  // Step 3: Revisão
  // ────────────────────────────────────────────
  const renderStep3 = () => (
    <>
      <Text style={[styles.sectionLabel, styles.sectionLabelFirst]}>Veículo</Text>
      <View style={styles.reviewCard}>
        {mainPhoto && (
          <Image
            source={{ uri: mainPhoto }}
            style={{
              width: '100%',
              height: 140,
              borderRadius: 12,
              marginBottom: 12,
            }}
            resizeMode="cover"
          />
        )}
        <View style={styles.reviewRow}>
          <Text style={styles.reviewLabel}>Placa</Text>
          <Text style={styles.reviewValue}>{placa || '—'}</Text>
        </View>
        <View style={styles.reviewDivider} />
        <View style={styles.reviewRow}>
          <Text style={styles.reviewLabel}>Modelo</Text>
          <Text style={styles.reviewValue}>{modelo || '—'}</Text>
        </View>
        <View style={styles.reviewDivider} />
        <View style={styles.reviewRow}>
          <Text style={styles.reviewLabel}>Cor</Text>
          <Text style={styles.reviewValue}>{cor || '—'}</Text>
        </View>
        <View style={styles.reviewDivider} />
        <View style={styles.reviewRow}>
          <Text style={styles.reviewLabel}>KM</Text>
          <Text style={styles.reviewValue}>{km || '—'}</Text>
        </View>
      </View>

      <Text style={styles.sectionLabel}>Cliente</Text>
      <View style={styles.reviewCard}>
        <View style={styles.reviewRow}>
          <Text style={styles.reviewLabel}>Nome</Text>
          <Text style={styles.reviewValue}>{cliente || '—'}</Text>
        </View>
        <View style={styles.reviewDivider} />
        <View style={styles.reviewRow}>
          <Text style={styles.reviewLabel}>Telefone</Text>
          <Text style={styles.reviewValue}>{telefone || '—'}</Text>
        </View>
      </View>

      <Text style={styles.sectionLabel}>
        Inspeção — {damagesCount} {damagesCount === 1 ? 'avaria' : 'avarias'}
      </Text>
      <View style={styles.reviewCard}>
        {fields.map((field, index) => (
          <React.Fragment key={index}>
            {index > 0 && <View style={styles.reviewDivider} />}
            <View style={styles.reviewDamageItem}>
              <View
                style={[
                  styles.reviewDamageDot,
                  { backgroundColor: getSeverityColor(field.severity) },
                ]}
              />
              <Text style={styles.reviewDamageText}>
                {field.key || `Campo ${index + 1}`}
              </Text>
              <Text
                style={[
                  styles.reviewDamageSeverity,
                  { color: getSeverityColor(field.severity) },
                ]}
              >
                {getSeverityLabel(field.severity)}
              </Text>
            </View>
          </React.Fragment>
        ))}
      </View>
    </>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity style={styles.backBtn} onPress={handleBack}>
            <Ionicons name="chevron-back" size={22} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{stepTitles[currentStep - 1]}</Text>
        </View>
        <Text style={styles.stepIndicator}>
          {currentStep}/{TOTAL_STEPS}
        </Text>
      </View>

      {/* Progress bar */}
      <View style={styles.progressBarContainer}>
        {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.progressSegment,
              i < currentStep && styles.progressSegmentActive,
            ]}
          />
        ))}
      </View>

      {/* Content */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Footer buttons */}
      <View style={styles.footer}>
        {currentStep > 1 && (
          <TouchableOpacity style={styles.footerBtnSecondary} onPress={handleBack}>
            <Text style={styles.footerBtnSecondaryText}>Voltar</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={styles.footerBtnPrimary}
          onPress={currentStep === TOTAL_STEPS ? handleSave : handleNext}
        >
          <LinearGradient
            colors={['#000000', '#333333']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.footerBtnGradient}
          >
            <Text style={styles.footerBtnPrimaryText}>
              {currentStep === TOTAL_STEPS ? 'Salvar Checklist' : 'Próximo'}
            </Text>
            <Ionicons
              name={currentStep === TOTAL_STEPS ? 'checkmark-circle' : 'chevron-forward'}
              size={20}
              color="#fff"
            />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default NewChecklistScreen;
