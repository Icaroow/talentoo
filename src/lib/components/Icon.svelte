<!--
	Ícone decorativo. Sempre aria-hidden: o significado tem de estar no texto ao lado.
	Uso: <Icon name="search" />
-->
<script module>
	import {
		Hammer,
		Wrench,
		Scissors,
		Heart,
		BookOpen,
		Laptop,
		Palette,
		Camera,
		Briefcase,
		Search,
		MapPin,
		Menu,
		X,
		Eye,
		EyeOff,
		Phone,
		Mail,
		Clock,
		CircleCheck,
		CircleAlert,
		ChevronRight,
		User,
		LogOut,
		SlidersHorizontal,
		Calendar,
		MessageCircle,
		Send,
		Share2,
		ArrowLeft,
		Info,
		Plus,
		Image,
		BadgeCheck,
		ClipboardList,
		Wallet,
		Bell
	} from '@lucide/svelte';

	/** @typedef {keyof typeof icones} IconName */

	export const icones = {
		hammer: Hammer,
		wrench: Wrench,
		scissors: Scissors,
		heart: Heart,
		book: BookOpen,
		laptop: Laptop,
		palette: Palette,
		camera: Camera,
		briefcase: Briefcase,
		search: Search,
		pin: MapPin,
		menu: Menu,
		close: X,
		eye: Eye,
		'eye-off': EyeOff,
		phone: Phone,
		mail: Mail,
		clock: Clock,
		check: CircleCheck,
		alert: CircleAlert,
		chevron: ChevronRight,
		user: User,
		logout: LogOut,
		filters: SlidersHorizontal,
		calendar: Calendar,
		chat: MessageCircle,
		send: Send,
		share: Share2,
		back: ArrowLeft,
		info: Info,
		bell: Bell,
		plus: Plus,
		image: Image,
		verified: BadgeCheck,
		list: ClipboardList,
		wallet: Wallet
	};
</script>

<script>
	/** @type {{ name: keyof typeof icones, size?: number, strokeWidth?: number }} */
	let { name, size = 20, strokeWidth = 2 } = $props();
	const Componente = $derived(icones[name]);
</script>

<Componente {size} {strokeWidth} aria-hidden="true" focusable="false" />
