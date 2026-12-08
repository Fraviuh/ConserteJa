import { router } from 'expo-router';
import { Text } from 'react-native';
import { BadgeStatus, Botao, Cartao, Estrelas, Linha, Tela, Titulo, s } from '../../../components/ui';
import { cores } from '../../../theme';

export default function PerfilPrestador() {
  return (
    <Tela>
      <Titulo sub="Prestador verificado · Campinas">Carlos Lima</Titulo>
      <Cartao>
        <Estrelas nota={5} tamanho={20} />
        <Text style={s.suave}>4,9 de média em 132 serviços</Text>
      </Cartao>
      <Cartao>
        <Text style={s.subtitulo}>Especialidades e área</Text>
        <Linha icone="water" texto="Hidráulica" />
        <Linha icone="flash" texto="Elétrica" />
        <Linha icone="map" texto="Raio de atendimento: 10 km do Centro" />
      </Cartao>
      <Cartao>
        <Text style={s.subtitulo}>Agenda</Text>
        <Linha icone="calendar" texto="Seg a Sex · 08:00 às 19:00" />
        <Linha icone="calendar-outline" texto="Sábado · 08:00 às 12:00" />
      </Cartao>
      <Cartao>
        <Text style={s.subtitulo}>Configurações</Text>
        <Linha icone="business" texto="Dados bancários · Pix carlos@exemplo.com" />
        <Linha icone="document-attach" texto="Documentos" direita={<Text style={{ color: cores.sucesso, fontWeight: '700' }}>Aprovados</Text>} />
        <Linha icone="help-buoy" texto="Suporte" />
      </Cartao>
      <Botao titulo="Sair" variante="secundario" onPress={() => router.replace('/')} />
    </Tela>
  );
}
