<script>
	import { resolve } from '$app/paths';
	import PageHeader from '#lib/components/PageHeader.svelte';
</script>

<svelte:head>
	<title>Termos de uso | Talentoo</title>
	<meta name="description" content="Regras de uso da plataforma Talentoo." />
</svelte:head>

<PageHeader titulo="Termos de uso" texto="Última atualização: Janeiro de 2025" />

<div class="container secao">
	<article class="legal">
		<section>
			<h2>1. Aceite dos Termos</h2>
			<p>
				Ao acessar e utilizar a plataforma Talentoo, você concorda em cumprir e estar sujeito aos
				seguintes termos e condições de uso. Se você não concordar com estes termos, por favor, não
				utilize nossos serviços.
			</p>
		</section>

		<section>
			<h2>2. Descrição do Serviço</h2>
			<p>
				O Talentoo é uma plataforma digital que atua exclusivamente como <strong>
					intermediário tecnológico
				</strong>
				para conectar profissionais autônomos qualificados com clientes que buscam serviços especializados.
				Conforme o Art. 442-B da CLT e Lei 13.467/2017, nossa plataforma facilita contratos de
				<strong>prestação de serviços autônoma</strong>, sem estabelecer vínculo empregatício entre
				a plataforma e os profissionais.
			</p>

			<h3>Natureza da Relação:</h3>
			<ul>
				<li>
					<strong>Plataforma:</strong> Provedor de serviços tecnológicos conforme Marco Civil da Internet
					(Lei 12.965/2014)
				</li>
				<li>
					<strong>Profissionais:</strong> Prestadores autônomos de serviços, preferencialmente registrados
					como MEI ou pessoa jurídica
				</li>
				<li><strong>Clientes:</strong> Tomadores de serviços especializados</li>
				<li>
					<strong>Relacionamento:</strong> Exclusivamente comercial/contratual, sem subordinação ou vínculo
					trabalhista
				</li>
			</ul>
		</section>

		<section>
			<h2>3. Cadastro e Conta de Usuário</h2>

			<h3>Requisitos Gerais:</h3>
			<ul>
				<li>Você deve fornecer informações precisas e atualizadas durante o cadastro</li>
				<li>É responsável pela confidencialidade de sua senha</li>
				<li>Deve notificar imediatamente sobre qualquer uso não autorizado de sua conta</li>
				<li>Usuários menores de 18 anos devem ter autorização dos pais ou responsáveis</li>
			</ul>

			<h3>Requisitos para Profissionais:</h3>
			<ul>
				<li>
					<strong>Recomendado:</strong> Registro como MEI (Microempreendedor Individual) conforme LC 123/2006
				</li>
				<li>
					<strong>Comprovação:</strong> Documentação que comprove capacitação técnica na área de atuação
				</li>
				<li>
					<strong>Autonomia:</strong> Capacidade de prestar serviços de forma independente, sem subordinação
				</li>
				<li>
					<strong>Responsabilidade Tributária:</strong> Responsabilidade pelas próprias obrigações fiscais
					e previdenciárias
				</li>
				<li>
					<strong>Ferramentas Próprias:</strong> Disponibilidade de equipamentos e materiais necessários
					para execução dos serviços
				</li>
			</ul>
		</section>

		<section>
			<h2>4. Responsabilidades dos Usuários</h2>

			<h3>Profissionais:</h3>
			<ul>
				<li>Fornecer informações verdadeiras sobre qualificações e experiência</li>
				<li>Executar os serviços conforme acordado com o cliente</li>
				<li>Manter postura profissional e respeitosa</li>
				<li>Cumprir prazos estabelecidos</li>
			</ul>

			<h3>Clientes:</h3>
			<ul>
				<li>Fornecer informações claras sobre o serviço desejado</li>
				<li>Efetuar pagamentos conforme acordado</li>
				<li>Tratar profissionais com respeito e cortesia</li>
				<li>Fornecer feedback honesto e construtivo</li>
			</ul>
		</section>

		<section>
			<h2>5. Política de Privacidade</h2>
			<p>
				Sua privacidade é importante para nós. Coletamos, usamos e protegemos suas informações
				conforme descrito em nossa <a href={resolve('/privacidade')}>Política de Privacidade</a>.
			</p>
		</section>

		<section>
			<h2>6. Conduta Proibida</h2>
			<p>É expressamente proibido:</p>
			<ul>
				<li>Usar a plataforma para atividades ilegais ou fraudulentas</li>
				<li>Publicar conteúdo ofensivo, discriminatório ou inadequado</li>
				<li>Tentar burlar sistemas de segurança da plataforma</li>
				<li>Usar informações de outros usuários indevidamente</li>
				<li>Criar múltiplas contas para contornar suspensões</li>
			</ul>
		</section>

		<section>
			<h2>7. Natureza Autônoma dos Serviços e Ausência de Vínculo Empregatício</h2>

			<h3>Declaração de Autonomia (Art. 442-B CLT):</h3>
			<p>Os profissionais cadastrados na plataforma declaram e reconhecem que:</p>
			<ul>
				<li>
					<strong>Autonomia:</strong> Prestam serviços de forma autônoma, sem subordinação hierárquica
				</li>
				<li>
					<strong>Habitualidade:</strong> Não há exclusividade ou habitualidade na prestação de serviços
				</li>
				<li>
					<strong>Pessoalidade:</strong> Podem se fazer substituir por outros profissionais qualificados
				</li>
				<li>
					<strong>Onerosidade:</strong> A remuneração é estabelecida por projeto/resultado, não por tempo
				</li>
				<li>
					<strong>Risco:</strong> Assumem os riscos da atividade profissional (Art. 593-609 Código Civil)
				</li>
			</ul>

			<h3>Inexistência de Vínculo Trabalhista:</h3>
			<p>Fica expressamente estabelecido que não há entre o Talentoo e os profissionais:</p>
			<ul>
				<li>Relação de emprego nos termos dos Arts. 2º e 3º da CLT</li>
				<li>Subordinação jurídica, técnica ou econômica</li>
				<li>Controle de jornada ou horário de trabalho</li>
				<li>Exclusividade na prestação de serviços</li>
				<li>Responsabilidade por encargos trabalhistas ou previdenciários</li>
			</ul>
		</section>

		<section>
			<h2>8. Limitação de Responsabilidade</h2>
			<p>
				O Talentoo atua exclusivamente como <strong>provedor de aplicação de internet</strong> (Art. 15,
				Marco Civil). Não somos responsáveis por:
			</p>
			<ul>
				<li>Qualidade, execução ou resultados dos serviços prestados pelos profissionais</li>
				<li>Disputas contratuais entre usuários da plataforma</li>
				<li>Danos materiais ou morais resultantes da relação entre usuários</li>
				<li>Problemas técnicos temporários ou falhas de conectividade</li>
				<li>Obrigações fiscais, tributárias ou previdenciárias dos usuários</li>
				<li>Acidentes de trabalho ou danos ocorridos durante a prestação de serviços</li>
			</ul>
		</section>

		<section>
			<h2>9. Cláusula Compromissória - Arbitragem</h2>
			<p>Conforme Lei 9.307/1996 (Lei de Arbitragem), fica estabelecido que:</p>
			<ul>
				<li>
					<strong>Método Preferencial:</strong> Conflitos entre usuários e a plataforma serão preferencialmente
					resolvidos por arbitragem
				</li>
				<li>
					<strong>Câmara Arbitral:</strong> Arbitragem será conduzida por câmara arbitral especializada
					em tecnologia
				</li>
				<li>
					<strong>Mediação Prévia:</strong> Tentativa obrigatória de mediação antes do procedimento arbitral
				</li>
				<li><strong>Lei Aplicável:</strong> Arbitragem regida pelo direito brasileiro</li>
				<li><strong>Idioma:</strong> Procedimentos conduzidos em português</li>
			</ul>
		</section>

		<section>
			<h2>10. Cooperativas de Trabalho</h2>
			<p>
				Conforme Lei 5.764/1971, a plataforma aceita profissionais vinculados a cooperativas de
				trabalho, estabelecendo:
			</p>
			<ul>
				<li><strong>Relação Triangular:</strong> Talentoo ↔ Cooperativa ↔ Cooperado</li>
				<li>
					<strong>Responsabilidade:</strong> A cooperativa é responsável pelos direitos trabalhistas dos
					cooperados
				</li>
				<li>
					<strong>Documentação:</strong> Apresentação de certificado de regularidade da cooperativa
				</li>
			</ul>
		</section>

		<section>
			<h2>11. Modificações dos Termos</h2>
			<p>
				Reservamo-nos o direito de modificar estes termos a qualquer momento. As alterações entrarão
				em vigor imediatamente após sua publicação na plataforma. É responsabilidade do usuário
				revisar periodicamente os termos.
			</p>
		</section>

		<section>
			<h2>12. Marco Legal e Lei Aplicável</h2>
			<p>Estes termos são fundamentados e regidos pelo seguinte marco legal brasileiro:</p>
			<ul>
				<li><strong>CLT (Consolidação das Leis do Trabalho):</strong> Arts. 2º, 3º e 442-B</li>
				<li>
					<strong>Lei 13.467/2017:</strong> Reforma Trabalhista - flexibilização da prestação autônoma
				</li>
				<li>
					<strong>Código Civil (Lei 10.406/2002):</strong> Arts. 593-609 (contratos de empreitada)
				</li>
				<li><strong>Lei Complementar 123/2006:</strong> Estatuto do MEI</li>
				<li><strong>Leis 8.212/1991 e 8.213/1991:</strong> Legislação previdenciária</li>
				<li><strong>Lei 5.764/1971:</strong> Lei das Cooperativas</li>
				<li><strong>Lei 9.307/1996:</strong> Lei de Arbitragem</li>
				<li><strong>Lei 13.709/2018:</strong> LGPD</li>
				<li><strong>Lei 12.965/2014:</strong> Marco Civil da Internet</li>
			</ul>
			<p>
				Qualquer disputa não resolvida por arbitragem será submetida aos tribunais competentes do
				Brasil.
			</p>
		</section>

		<section>
			<h2>13. Contato e Departamento Jurídico</h2>
			<p>Para questões sobre estes termos, relações de trabalho ou aspectos legais:</p>
			<ul>
				<li><strong>Departamento Jurídico:</strong> Dr. Carlos Mendes (OAB/PA 12345)</li>
				<li>E-mail: <a href="mailto:juridico@talentoo.com">juridico@talentoo.com</a></li>
				<li>Telefone: (94) 99254-7334</li>
				<li>Endereço: Parauapebas - PA, Brasil</li>
			</ul>

			<div class="destaque">
				<p><strong>Declaração de Conformidade Legal</strong></p>
				<p>
					Este documento foi elaborado em conformidade com a legislação trabalhista brasileira
					vigente, especialmente considerando as disposições da CLT, Reforma Trabalhista (Lei
					13.467/2017) e demais marcos legais aplicáveis, visando assegurar a caracterização
					adequada das relações de prestação de serviços autônomos via plataforma digital.
				</p>
			</div>
		</section>
	</article>
</div>

<style>
	.legal {
		max-width: 46rem;
		overflow-wrap: break-word; /* e-mails e endereços longos quebram em telas estreitas */
		background: var(--branco);
		border: 1px solid var(--borda);
		border-radius: var(--raio-m);
		padding: var(--esp-5);
	}

	@media (min-width: 48rem) {
		.legal {
			padding: var(--esp-7);
		}
	}

	.legal :global(section) {
		margin-bottom: var(--esp-6);
	}

	.legal :global(h2) {
		font-size: var(--t2);
		margin-top: var(--esp-6);
	}

	.legal :global(h3) {
		color: var(--azul);
		margin-top: var(--esp-5);
	}

	.legal :global(li) {
		margin-bottom: var(--esp-2);
	}

	.legal :global(.destaque) {
		background: var(--azul-nevoa);
		border-left: 6px solid var(--azul);
		border-radius: var(--raio-p);
		padding: var(--esp-4) var(--esp-5);
		margin-block: var(--esp-5);
	}

	.legal :global(.destaque :last-child) {
		margin-bottom: 0;
	}

	.legal :global(.tabela) {
		overflow-x: auto;
		margin-block: var(--esp-4);
	}

	.legal :global(table) {
		width: 100%;
		min-width: 30rem;
		border-collapse: collapse;
	}

	.legal :global(th),
	.legal :global(td) {
		text-align: left;
		padding: var(--esp-3);
		border: 1px solid var(--borda-campo);
		vertical-align: top;
	}

	.legal :global(th) {
		background: var(--azul-nevoa);
	}
</style>
