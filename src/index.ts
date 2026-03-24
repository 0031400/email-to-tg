import PostalMime from 'postal-mime';
interface Env {
	ChatId: string;
	BotToken: string;
}
export default {
	async fetch(request: Request, env: Env, ctx: ExecutionContext) {
		return new Response('hello world');
	},
	async email(message: ForwardableEmailMessage, env: Env, ctx: ExecutionContext) {
		const chatId = env.ChatId;
		const botToken = env.BotToken;
		const emailData = await PostalMime.parse(message.raw);
		let data = `from: ${message.from}\nto: ${message.to}\nsubject: ${emailData.subject}`;
		if (emailData.html) {
			const form = new FormData();
			form.append('chat_id', chatId);
			form.append('document', new Blob([emailData.html], { type: 'text/html' }), 'index.html');
			await fetch(`https://api.telegram.org/bot${botToken}/sendDocument`, {
				method: 'POST',
				body: form,
			});
		}
		if (emailData.date) {
			data = data + `\ndate: ${emailData.date}`;
		}
		if (emailData.text) {
			data = data + `\ntext: ${emailData.text}`;
		}
		await fetch(`https://api.telegram.org/bot${botToken}/sendMessage?chat_id=${chatId}&text=${encodeURIComponent(data)}`);
	},
} satisfies ExportedHandler<Env>;
