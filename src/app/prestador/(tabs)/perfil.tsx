import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { Avatar, Botao, Cartao, Estrelas, Linha, Secao, Tela, s } from '../../../components/ui';
import { cores, espaco } from '../../../theme';

export default function PerfilPrestador() {
  return (
    <Tela topo>
      <View style={{ alignItems: 'center', gap: espaco.sm, marginTop: espaco.sm }}>
        <Avatar nome="Carlos Lima" tamanho={88} cor={cores.destaque} />
        <Text style={s.titulo}>Carlos Lima</Text>
        <Text style={s.suave}>Prestador verificado · Campinas</Text>
        <Estrelas nota={5} tamanho={18} />
        <Text style={[s.suave, { fontSize: 12 }]}>4,9 de média em 132 serviços</Text>
      </View>
      <Secao titulo="Especialidades e área" />
      <Cartao>
        <Linha icone="water-outline" texto="Hidráulica" />
        <Linha icone="flash-outline" texto="Elétrica" />
        <Linha icone="map-outline" texto="Raio de atendimento: 10 km do Centro" />
      </Cartao>
      <Secao titulo="Agenda" />
      <Cartao>
        <Linha icone="calendar-outline" texto="Seg a Sex · 08:00 às 19:00" />
        <Linha icone="calendar-clear-outline" texto="Sábado · 08:00 às 12:00" />
      </Cartao>
      <Secao titulo="Configurações" />
      <Cartao>
        <Linha icone="business-outline" texto="Dados bancários · Pix carlos@exemplo.com" />
        <Linha icone="document-attach-outline" texto="Documentos" direita={<Text style={{ color: cores.sucesso, fontWeight: '700' }}>Aprovados</Text>} />
        <Linha icone="help-buoy-outline" texto="Suporte" />
      </Cartao>
      <Botao titulo="Sair" icone="log-out-outline" variante="secundario" onPress={() => router.replace('/')} />
    </Tela>
  );
}
