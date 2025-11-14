import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import { BarChart, PieChart } from 'react-native-chart-kit';

export default function App() {
  const [produto, setProduto] = useState('');
  const [quantidade, setQuantidade] = useState('');
  const [valor, setValor] = useState('');
  const [vendas, setVendas] = useState([]);

  useEffect(() => {
    const carregar = async () => {
      const data = await AsyncStorage.getItem('@vendas');
      if (data) setVendas(JSON.parse(data));
    };
    carregar();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem('@vendas', JSON.stringify(vendas));
  }, [vendas]);

  const adicionarVenda = () => {
    if (produto && quantidade && valor) {
      const novaVenda = {
        id: Date.now().toString(),
        produto,
        quantidade: Number(quantidade),
        valor: Number(valor),
      };
      setVendas([...vendas, novaVenda]);
      setProduto('');
      setQuantidade('');
      setValor('');
    }
  };

  const limparVendas = async () => {
    Alert.alert(
      "Apagar tudo?",
      "Tem certeza que deseja apagar todas as vendas?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Apagar",
          style: "destructive",
          onPress: async () => {
            setVendas([]);
            await AsyncStorage.removeItem('@vendas');
          },
        },
      ]
    );
  };

  const total = vendas.reduce((acc, v) => acc + v.quantidade * v.valor, 0);

  const nomes = vendas.map(v => v.produto);
  const totais = vendas.map(v => v.quantidade * v.valor);
  const pieData = vendas.map(v => ({
    name: v.produto,
    population: v.quantidade * v.valor,
    color: '#' + ((Math.random() * 0xffffff) << 0).toString(16),
    legendFontColor: '#333',
    legendFontSize: 12,
  }));

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.titulo}>🍪 App de Vendas e Análise</Text>

      <View style={styles.form}>
        <TextInput
          style={styles.input}
          placeholder="Nome do produto (Qualitativo)"
          placeholderTextColor="#888"
          value={produto}
          onChangeText={setProduto}
        />
        <TextInput
          style={styles.input}
          placeholder="Quantidade (Quantitativo)"
          placeholderTextColor="#888"
          keyboardType="numeric"
          value={quantidade}
          onChangeText={setQuantidade}
        />
        <TextInput
          style={styles.input}
          placeholder="Valor (Quantitativo)"
          placeholderTextColor="#888"
          keyboardType="numeric"
          value={valor}
          onChangeText={setValor}
        />

        <Button title="Adicionar Venda" onPress={adicionarVenda} color="#4CAF50" />
        <View style={{ marginTop: 10 }}>
          <Button title="🧹 Limpar Tudo" onPress={limparVendas} color="#E53935" />
        </View>
      </View>

      <Text style={styles.total}>💰 Total em vendas: R$ {total.toFixed(2)}</Text>

      {vendas.length > 0 && (
        <>
          <Text style={styles.graficoTitulo}>📊 Gráfico de Barras (Quantitativo)</Text>
          <BarChart
            data={{
              labels: nomes,
              datasets: [{ data: totais }],
            }}
            width={Dimensions.get('window').width - 40}
            height={220}
            fromZero
            chartConfig={{
              backgroundColor: '#fff',
              backgroundGradientFrom: '#fff',
              backgroundGradientTo: '#fff',
              decimalPlaces: 2,
              color: (opacity = 1) => `rgba(75, 192, 192, ${opacity})`,
              labelColor: () => '#333',
            }}
            style={styles.grafico}
          />

          <Text style={styles.graficoTitulo}>🥧 Gráfico de Pizza (Distribuição)</Text>
          <PieChart
            data={pieData}
            width={Dimensions.get('window').width - 40}
            height={220}
            chartConfig={{
              color: () => '#000',
            }}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="15"
          />
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fafafa',
    padding: 20,
  },
  titulo: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 10,
    color: '#4CAF50',
  },
  form: {
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    backgroundColor: '#fff',
    color: '#000',
  },
  total: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 15,
    color: '#333',
  },
  graficoTitulo: {
    textAlign: 'center',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 10,
    color: '#444',
  },
  grafico: {
    marginVertical: 10,
    borderRadius: 8,
  },
});

