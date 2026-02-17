import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { styles } from './styles';

const HomeScreen = () => {
  const router = useRouter();

  const recentChecklists = [
    { 
      id: 1, 
      placa: 'ABC-1234', 
      modelo: 'Honda Civic',
      cliente: 'João Silva',
      status: 'completo', 
      horario: '14:30', 
      danos: 0,
      photo: 'https://images.unsplash.com/photo-1533473359331-0135ef1bcfb0?q=80&w=200&auto=format&fit=crop' 
    },
    { 
      id: 2, 
      placa: 'XYZ-5678', 
      modelo: 'Toyota Corolla',
      cliente: 'Maria Santos',
      status: 'pendente', 
      horario: '13:45', 
      danos: 2,
      photo: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?q=80&w=200&auto=format&fit=crop'
    },
    { 
      id: 3, 
      placa: 'DEF-9012', 
      modelo: 'Fiat Pulse',
      cliente: 'Empresa ABC',
      status: 'completo', 
      horario: '12:20', 
      danos: 1,
      photo: 'https://images.unsplash.com/photo-1583121274602-3e2820c698d9?q=80&w=200&auto=format&fit=crop'
    },
    { 
      id: 4, 
      placa: 'GHI-3456', 
      modelo: 'Jeep Compass',
      cliente: 'Carlos Pereira',
      status: 'completo', 
      horario: '11:15', 
      danos: 0,
      photo: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=200&auto=format&fit=crop'
    },
  ];


  const getStatusIcon = (status: string) => {
    return status === 'completo' ? 'checkmark-circle' : 'time-outline';
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Olá</Text>
          <Text style={styles.userName}>Fulano</Text>
        </View>
        <TouchableOpacity style={styles.profileButton}>
          <Ionicons name="person-circle-outline" size={48} color="#000" />
        </TouchableOpacity>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Stats Card */}
        <LinearGradient
          colors={['#000000', '#333333']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.statsCard}
        >
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>12</Text>
            <Text style={styles.statLabel}>Hoje</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>3</Text>
            <Text style={styles.statLabel}>Pendentes</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>5</Text>
            <Text style={styles.statLabel}>Com Danos</Text>
          </View>
        </LinearGradient>

        {/* Search Bar */}
        <TouchableOpacity style={styles.searchBar}>
          <Ionicons name="search-outline" size={20} color="#666" />
          <Text style={styles.searchPlaceholder}>Pesquisar por placa...</Text>
        </TouchableOpacity>

        {/* New Checklist Button */}
        <TouchableOpacity style={styles.newChecklistButton} onPress={() => router.push('/new-checklist')}>
          <LinearGradient
            colors={['#000000', '#333333']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.buttonGradient}
          >
            <View style={styles.iconCircle}>
              <Ionicons name="add" size={28} color="#fff" />
            </View>
            <Text style={styles.newChecklistText}>Novo Checklist</Text>
            <Ionicons name="chevron-forward" size={20} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>

        {/* Recent Checklists */}
        <View style={styles.recentSection}>
          <Text style={styles.sectionTitle}>Checklists Recentes</Text>
          
          {recentChecklists.map((item) => (
            <TouchableOpacity 
              key={item.id} 
              style={styles.checklistCard}
              onPress={() => router.push(`/details/${item.id}`)}
            >
              <View style={styles.checklistLeft}>
                <Image 
                  source={{ uri: item.photo }} 
                  style={styles.vehicleImage}
                  resizeMode="cover"
                />
                <View style={styles.checklistInfo}>
                  <Text style={styles.modeloText}>{item.modelo}</Text>
                  <Text style={styles.placaText}>{item.placa}</Text>
                   <Text style={styles.clienteText}>{item.cliente}</Text>
                  <Text style={styles.horarioText}>
                    <Ionicons name="time-outline" size={12} color="#666" /> {item.horario}
                  </Text>
                </View>
              </View>
              
              <View style={styles.checklistRight}>
                {item.danos > 0 && (
                  <View style={styles.danosBadge}>
                    <Ionicons name="alert-circle" size={14} color="#000" />
                    <Text style={styles.danosText}>{item.danos}</Text>
                  </View>
                )}
                <Ionicons 
                  name={getStatusIcon(item.status)} 
                  size={24} 
                  color={item.status === 'completo' ? '#000' : '#666'} 
                />
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

export default HomeScreen;