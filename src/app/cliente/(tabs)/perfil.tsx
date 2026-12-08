import { router } from 'expo-router';
import { Text } from 'react-native';
import { Botao, Cartao, Estrelas, Linha, Tela, Titulo, s } from '../../../components/ui';

export default function PerfilCliente() {
  return (
    <Tela>
      <Titulo sub="Cliente desde dez/2026">Ana Souza</Titulo>
      <Cartao>
        <Text style={s.subtitulo}>Sua reputação</Text>
        <Estrelas nota={5} tamanho={20} />
        <Text style={s.suave}>4,9 de média em 12 serviços</Text>
      </Cartao>
      <Cartao>
        <Text style={s.subtitulo}>Dados pessoais</Text>
        <Linha icone="card" texto="CPF 123.456.789-00" />
        <Linha icone="call" texto="(19) 99999-1234" />
        <Linha icone="mail" texto="ana@exemplo.com" />
        <Linha icone="location" texto="Rua das Flores, 120 - Centro, Campinas" />
      </Cartao>
      <Cartao>
        <Text style={s.subtitulo}>Pagamento</Text>
        <Linha icone="card-outline" texto="Visa •••• 4321 (principal)" />
        <Linha icone="qr-code-outline" texto="Pix" />
      </Cartao>
      <Cartao>
        <Text style={s.subtitulo}>Suporte</Text>
        <Linha icone="help-circle-outline" texto="Central de ajuda" />
        <Linha icone="chatbubbles-outline" texto="Falar com o suporte" />
      </Cartao>
      <Botao titulo="Sair" variante="secundario" onPress={() => router.replace('/')} />
    </Tela>
  );
}
