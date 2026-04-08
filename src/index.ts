import PostalMime from 'postal-mime';
interface Env {
	ChatId: string;
	BotToken: string;
	WebHookUrl: string;
}
function encodeBase64Utf8(value: string) {
	const bytes = new TextEncoder().encode(value);
	let binary = '';

	for (const byte of bytes) {
		binary += String.fromCharCode(byte);
	}

	return btoa(binary);
}
export default {
	async fetch(request: Request, env: Env, ctx: ExecutionContext) {
		return new Response('hello world');
	},
	async email(message: ForwardableEmailMessage, env: Env, ctx: ExecutionContext) {
		const chatId = env.ChatId;
		const botToken = env.BotToken;
		const emailData = await PostalMime.parse(message.raw);
		let data = `from: ${message.from}\nto: ${message.to}`;
		if (emailData.html) {
			const form = new FormData();
			form.append('chat_id', chatId);
			form.append('document', new Blob([emailData.html], { type: 'text/html' }), 'index.html');
			try {
				await fetch(`https://api.telegram.org/bot${botToken}/sendDocument`, {
					method: 'POST',
					body: form,
				});
			} catch (e) {
				console.error(e);
			}
		}
		if (emailData.subject) {
			data = data + `\nsubject: ${emailData.subject}`;
		}
		if (emailData.date) {
			data = data + `\ndate: ${emailData.date}`;
		}
		if (emailData.text) {
			data = data + `\ntext: ${emailData.text}`;
		}
		try {
			await fetch(`https://api.telegram.org/bot${botToken}/sendMessage?chat_id=${chatId}&text=${encodeURIComponent(data)}`);
		} catch (e) {
			console.error(e);
		}
		if (env.WebHookUrl) {
			let data: {
				from: string;
				to: string;
				subject?: string;
				date?: string;
				text?: string;
				html?: string;
			} = { from: message.from, to: message.to };
			if (emailData.subject) {
				data.subject = emailData.subject;
			}
			if (emailData.date) {
				data.date = emailData.date;
			}
			if (emailData.text) {
				data.text = encodeBase64Utf8(emailData.text);
			}
			if (emailData.html) {
				data.html = encodeBase64Utf8(emailData.html);
			}
			try {
				await fetch(`${env.WebHookUrl}`, {
					method: 'POST',
					body: JSON.stringify(data),
					headers: {
						'Content-Type': 'application/json',
					},
				});
			} catch (e) {
				console.error(e);
			}
		}
	},
} satisfies ExportedHandler<Env>;
