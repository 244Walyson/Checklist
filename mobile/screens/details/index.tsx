import React, { useRef } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StatusBar,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { styles } from './styles';

type SeverityLevel = 'ok' | 'leve' | 'moderado' | 'grave';

const HEADER_MAX_HEIGHT = 380;
const HEADER_MIN_HEIGHT = 20;
const SCROLL_DISTANCE = HEADER_MAX_HEIGHT - HEADER_MIN_HEIGHT;

const ChecklistDetailScreen = () => {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const scrollY = useRef(new Animated.Value(0)).current;

  // Animações baseadas no scroll
  const headerHeight = scrollY.interpolate({
    inputRange: [0, SCROLL_DISTANCE],
    outputRange: [HEADER_MAX_HEIGHT, HEADER_MIN_HEIGHT],
    extrapolate: 'clamp',
  });

  const imageOpacity = scrollY.interpolate({
    inputRange: [0, SCROLL_DISTANCE / 2, SCROLL_DISTANCE],
    outputRange: [1, 0.4, 0],
    extrapolate: 'clamp',
  });

  const overlayOpacity = scrollY.interpolate({
    inputRange: [0, SCROLL_DISTANCE / 3],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  // Dados do checklist vindos do backend
  const checklistData = {
    id: id || 'CHK-001',
    placa: 'ABC-1234',
    modelo: 'Honda Civic 2023',
    cor: 'Preto',
    dataEntrada: '14/02/2026',
    horaEntrada: '14:30',
    cliente: 'João Silva',
    telefone: '(11) 98765-4321',
    km: '45.320',
    mainImgUrl: 'https://images.unsplash.com/photo-1617531653332-bd46c24f2068?w=800',
    status: 'Em Análise',
    totalDanos: 5,
    fields: [
      {
        key: 'Porta Dianteira Direita',
        value: 'Leve risco de 5cm',
        severity: 'leve' as SeverityLevel,
        imgUrl: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=400',
        isStandard: true,
      },
      {
        key: 'Porta Dianteira Esquerda',
        value: 'Sem avarias',
        severity: 'ok' as SeverityLevel,
        imgUrl: null as string | null,
        isStandard: true,
      },
      {
        key: 'Capô',
        value: 'Amassado profundo',
        severity: 'grave' as SeverityLevel,
        imgUrl: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=400',
        isStandard: true,
      },
      {
        key: 'Para-choque Traseiro',
        value: 'Pintura descascada',
        severity: 'moderado' as SeverityLevel,
        imgUrl: 'https://images.unsplash.com/photo-1552519507-cf47e3f5e01e?w=400',
        isStandard: true,
      },
      {
        key: 'Porta-malas',
        value: 'Sem avarias',
        severity: 'ok' as SeverityLevel,
        imgUrl: null as string | null,
        isStandard: true,
      },
      {
        key: 'Retrovisor Esquerdo',
        value: 'Vidro trincado',
        severity: 'grave' as SeverityLevel,
        imgUrl: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=400',
        isStandard: false,
      },
      {
        key: 'Farol Dianteiro Direito',
        value: 'Quebrado',
        severity: 'grave' as SeverityLevel,
        imgUrl: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=400',
        isStandard: false,
      },
    ],
  };

  const getSeverityColor = (severity: SeverityLevel): string => {
    const colors: Record<SeverityLevel, string> = {
      ok: '#10b981',
      leve: '#f59e0b',
      moderado: '#f97316',
      grave: '#ef4444',
    };
    return colors[severity] || '#6b7280';
  };

  const getSeverityIcon = (severity: SeverityLevel): keyof typeof Ionicons.glyphMap => {
    const icons: Record<SeverityLevel, keyof typeof Ionicons.glyphMap> = {
      ok: 'checkmark-circle',
      leve: 'alert-circle',
      moderado: 'warning',
      grave: 'close-circle',
    };
    return icons[severity] || 'help-circle';
  };

  const getSeverityLabel = (severity: SeverityLevel): string => {
    const labels: Record<SeverityLevel, string> = {
      ok: 'OK',
      leve: 'Leve',
      moderado: 'Moderado',
      grave: 'Grave',
    };
    return labels[severity] || 'N/A';
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Imagem de fundo que colapsa no scroll */}
      <Animated.View style={[styles.headerBg, { height: headerHeight }]}>
        <Animated.Image
          source={{ uri: checklistData.mainImgUrl }}
          style={[styles.mainImage, { opacity: imageOpacity }]}
          resizeMode="cover"
        />
        <LinearGradient
          colors={['rgba(0,0,0,0.6)', 'transparent', 'rgba(0,0,0,0.8)']}
          style={styles.imageOverlay}
        />
      </Animated.View>

      {/* Botão voltar - sempre visível */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.back()}
      >
        <Ionicons name="chevron-back" size={24} color="#fff" />
      </TouchableOpacity>

      {/* Botão compartilhar - some com o scroll */}
      <Animated.View style={[styles.shareButtonWrapper, { opacity: overlayOpacity }]}>
        <TouchableOpacity style={styles.shareButton}>
          <Ionicons name="share-outline" size={22} color="#fff" />
        </TouchableOpacity>
      </Animated.View>

      {/* Conteúdo scrollável */}
      <Animated.ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingTop: HEADER_MAX_HEIGHT - 100 }}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false },
        )}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
      >
        {/* Info Card sobre a imagem */}
        <View style={styles.infoCard}>
          <View style={styles.infoHeader}>
            <View>
              <Text style={styles.placaText}>{checklistData.placa}</Text>
              <View style={styles.modeloRow}>
                <Ionicons name="car-sport-outline" size={14} color="#666" />
                <Text style={styles.modeloText}>{checklistData.modelo}</Text>
              </View>
            </View>
            <View style={styles.statusBadge}>
              <View style={[styles.statusDot, { backgroundColor: '#f59e0b' }]} />
              <Text style={styles.statusText}>{checklistData.status}</Text>
            </View>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Ionicons name="calendar-outline" size={16} color="#000" />
              <Text style={styles.statLabel}>{checklistData.dataEntrada}</Text>
            </View>
            <View style={styles.statItem}>
              <Ionicons name="time-outline" size={16} color="#000" />
              <Text style={styles.statLabel}>{checklistData.horaEntrada}</Text>
            </View>
            <View style={styles.statItem}>
              <Ionicons name="speedometer-outline" size={16} color="#000" />
              <Text style={styles.statLabel}>{checklistData.km} km</Text>
            </View>
          </View>
        </View>

        {/* Sheet de conteúdo com cantos arredondados */}
        <View style={styles.contentSheet}>
          {/* Informações do Cliente */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Informações do Cliente</Text>
            <View style={styles.clientCard}>
              <View style={styles.clientRow}>
                <Ionicons name="person-outline" size={20} color="#000" />
                <Text style={styles.clientText}>{checklistData.cliente}</Text>
              </View>
              <View style={styles.clientRow}>
                <Ionicons name="call-outline" size={20} color="#000" />
                <Text style={styles.clientText}>{checklistData.telefone}</Text>
              </View>
            </View>
          </View>

          {/* Resumo de Avarias */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Avarias Identificadas</Text>
              <View style={styles.damageBadge}>
                <Ionicons name="alert-circle" size={16} color="#000" />
                <Text style={styles.damageCount}>{checklistData.totalDanos}</Text>
              </View>
            </View>

            {/* Campos Padrão */}
            <Text style={styles.subsectionTitle}>Inspeção Padrão</Text>
            {checklistData.fields
              .filter(field => field.isStandard)
              .map((field, index) => (
                <TouchableOpacity key={index} style={styles.fieldCard}>
                  {field.imgUrl && (
                    <Image
                      source={{ uri: field.imgUrl }}
                      style={styles.fieldImage}
                    />
                  )}
                  <View style={styles.fieldContent}>
                    <View style={styles.fieldHeader}>
                      <Text style={styles.fieldKey}>{field.key}</Text>
                      <View style={[
                        styles.severityBadge,
                        { backgroundColor: `${getSeverityColor(field.severity)}15` },
                      ]}>
                        <Ionicons
                          name={getSeverityIcon(field.severity)}
                          size={14}
                          color={getSeverityColor(field.severity)}
                        />
                        <Text style={[
                          styles.severityText,
                          { color: getSeverityColor(field.severity) },
                        ]}>
                          {getSeverityLabel(field.severity)}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.fieldValue}>{field.value}</Text>
                  </View>
                  {field.imgUrl && (
                    <TouchableOpacity style={styles.expandButton}>
                      <Ionicons name="expand-outline" size={20} color="#000" />
                    </TouchableOpacity>
                  )}
                </TouchableOpacity>
              ))}

            {/* Campos Extras */}
            {checklistData.fields.some(f => !f.isStandard) && (
              <>
                <Text style={styles.subsectionTitle}>Inspeções Adicionais</Text>
                {checklistData.fields
                  .filter(field => !field.isStandard)
                  .map((field, index) => (
                    <TouchableOpacity key={`extra-${index}`} style={styles.fieldCard}>
                      {field.imgUrl && (
                        <Image
                          source={{ uri: field.imgUrl }}
                          style={styles.fieldImage}
                        />
                      )}
                      <View style={styles.fieldContent}>
                        <View style={styles.fieldHeader}>
                          <View style={styles.extraFieldHeader}>
                            <Text style={styles.fieldKey}>{field.key}</Text>
                            <View style={styles.extraBadge}>
                              <Text style={styles.extraBadgeText}>Extra</Text>
                            </View>
                          </View>
                          <View style={[
                            styles.severityBadge,
                            { backgroundColor: `${getSeverityColor(field.severity)}15` },
                          ]}>
                            <Ionicons
                              name={getSeverityIcon(field.severity)}
                              size={14}
                              color={getSeverityColor(field.severity)}
                            />
                            <Text style={[
                              styles.severityText,
                              { color: getSeverityColor(field.severity) },
                            ]}>
                              {getSeverityLabel(field.severity)}
                            </Text>
                          </View>
                        </View>
                        <Text style={styles.fieldValue}>{field.value}</Text>
                      </View>
                      {field.imgUrl && (
                        <TouchableOpacity style={styles.expandButton}>
                          <Ionicons name="expand-outline" size={20} color="#000" />
                        </TouchableOpacity>
                      )}
                    </TouchableOpacity>
                  ))}
              </>
            )}
          </View>

          {/* Botões de Ação */}
          <View style={styles.actionsSection}>
            <TouchableOpacity style={styles.secondaryButton}>
              <Ionicons name="create-outline" size={20} color="#000" />
              <Text style={styles.secondaryButtonText}>Editar Checklist</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.primaryButton}>
              <LinearGradient
                colors={['#000000', '#333333']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.buttonGradient}
              >
                <Ionicons name="document-text-outline" size={20} color="#fff" />
                <Text style={styles.primaryButtonText}>Gerar Orçamento</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          <View style={{ height: 40 }} />
        </View>
      </Animated.ScrollView>
    </View>
  );
};

export default ChecklistDetailScreen;