/**
 * ::: [ FOXTOOLS: PATROLLERS HELPER SCRIPT ] :::
 * 
 * •----------------------------------------------•
 * > Developers: Janorovic Volkov
 * > Type: MediaWiki JavaScript
 * 
 * See [[WP:FT]] for more information
 * about this script and its modules.
 * •----------------------------------------------•
 */
// <nowiki>
(() => {
	const autoconfirmed = mw.config.get("wgUserGroups").includes("autoconfirmed");
	const confirmed = mw.config.get('wgUserGroups').includes("confirmed");
	const sysop = mw.config.get('wgUserGroups').includes("sysop");
	if (!autoconfirmed && !sysop && !confirmed) return;
	const FT = (window.FoxTools = {
		version: "5.0",
		modules: {},
		userConfig: {},
		ads: "[[WP:FT|FT]]",
		dataPages: new Map(),
		initModule(name) {
			if (!FT.modules[name]) {
				importScript(`MediaWiki:Gadget-FoxTools-${name}.js`);
			}
		},
		register(name, moduleObj) {
			FT.modules[name] = moduleObj;
			console.log(`[${FT.ads}] Modul ${name} terdaftar.`);
			if (moduleObj.init) moduleObj.init();
		},
		getPref(key, fallback) {
			return (FT.userConfig[key] !== undefined ? FT.userConfig[key] : fallback);
		},
		loadModuleData(name, requiredArrays = []) {
			if (!["block", "delete", "protect", "report"].includes(name)) {
				return Promise.reject(new Error(`Unknown FoxTools data module: ${name}`));
			}
			if (!FT.dataPages.has(name)) {
				const title = `MediaWiki:Gadget-FoxTools-${name[0].toUpperCase()}${name.slice(1)}.json`;
				const request = new mw.Api().get({
					action: "query",
					titles: title,
					prop: "revisions",
					rvprop: "content",
					rvslots: "main",
					formatversion: 2
				}).then(result => {
					const page = result.query.pages && result.query.pages[0];
					const revision = page && page.revisions && page.revisions[0];
					const content = revision && revision.slots && revision.slots.main && revision.slots.main.content;
					if (typeof content !== "string") {
						throw new Error(`Missing or unreadable JSON page: ${title}`);
					}
					const data = JSON.parse(content);
					if (!data || typeof data !== "object" || Array.isArray(data)) {
						throw new Error(`Invalid JSON object in ${title}`);
					}
					return data;
				});
				FT.dataPages.set(name, request);
			}
			return FT.dataPages.get(name).then(data => {
				for (const path of requiredArrays) {
					const value = path.split(".").reduce((current, key) => current && current[key], data);
					if (!Array.isArray(value) || !value.length || value.some(option =>
						!option || typeof option.value !== "string" || typeof option.label !== "string"
					)) {
						throw new Error(`Invalid or empty options list "${path}" in ${name}.json`);
					}
				}
				const defaultPaths = {
					block: { reasons: "defaultReason", durations: "defaultDuration" },
					protect: { durations: "defaultDuration" },
					report: { types: "defaultType" },
					delete: {
						"reasons.generalCodes": "defaults.generalCodes",
						"reasons.otherCodes": "defaults.otherCodes",
						"reasons.combinedCodes": "defaults.combinedCodes",
						"reasons.generalText": "defaults.generalText",
						"reasons.otherText": "defaults.otherText",
						"reasons.combinedText": "defaults.combinedText"
					}
				};
				for (const arrayPath of requiredArrays) {
					const defaultPath = defaultPaths[name][arrayPath];
					if (!defaultPath) continue;
					const options = arrayPath.split(".").reduce((current, key) => current && current[key], data);
					const selected = defaultPath.split(".").reduce((current, key) => current && current[key], data);
					if (!options.some(option => option.value === selected)) {
						throw new Error(`Invalid default option "${defaultPath}" in ${name}.json`);
					}
				}
				if (name === "delete" && (!data.fullTextByCode || typeof data.fullTextByCode !== "object" || Array.isArray(data.fullTextByCode))) {
					throw new Error("Missing fullTextByCode object in delete.json");
				}
				return data;
			}).catch(error => {
				FT.dataPages.delete(name);
				const title = `MediaWiki:Gadget-FoxTools-${name[0].toUpperCase()}${name.slice(1)}.json`;
				console.error(`[${FT.ads}] Failed to load valid data from ${title}:`, error);
				if (mw.notify) mw.notify(`FoxTools could not load valid data from ${title}`, { type: "error" });
				throw error;
			});
		},
		radioOptions(options, groupName, selectedValue) {
			const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({
				"&": "&amp;",
				"<": "&lt;",
				">": "&gt;",
				'"': "&quot;",
				"'": "&#39;"
			})[char]);
			return options.map(option => {
				const value = escapeHTML(option.value);
				const checked = option.value === selectedValue ? " checked" : "";
				return `<label><input name="${escapeHTML(groupName)}" type="radio" value="${value}"${checked}>${escapeHTML(option.label)}</label>`;
			}).join("");
		}
	});
	importStylesheet('MediaWiki:Gadget-FoxTools-Styles.css');
	const username = mw.config.get("wgUserName");
	const prefPage = `User:${username}/Preferensi-FoxTools.json`;
	const prefURL = `/wiki/${prefPage}?action=raw&ctype=application/json`;
	async function loadPrefs() {
		try {
			const res = await fetch(prefURL);
			if (!res.ok) throw new Error("Not found");
			FT.userConfig = await res.json();
		} catch {
			console.warn(`[${FT.ads}] Preferensi tidak ditemukan, membuat baru...`);
			FT.userConfig = {
				ads: "[[WP:FT|FT]]",
				modules: ["Report", "Protect", "Delete", "Block", "Rollback"]
			};
			await createDefaultPrefs();
		}
		FT.ads = FT.userConfig.ads || "[[WP:FT|FT]]";
	}
	async function createDefaultPrefs() {
		const api = new mw.Api();
		const content = JSON.stringify(FT.userConfig, null, 2);
		try {
			await api.postWithToken("csrf", {
				action: "edit",
				title: prefPage,
				text: content,
				summary: `Membuat preferensi default (${FT.ads})`,
				tags: "FoxTools",
				minor: true,
				createonly: true
			});
			console.log(`[${FT.ads}] Preferensi baru berhasil dibuat di ${prefPage}`);
		} catch (err) {
			console.error(`[${FT.ads}] Gagal membuat halaman preferensi:`, err);
		}
	}
	async function init() {
		await loadPrefs();
		for (const name of FT.userConfig.modules) {
			FT.initModule(name);
		}
		importScript('MediaWiki:Gadget-FoxTools-Preference.js');
		console.log(`[${FT.ads}] Semua modul dimuat.`);
	}
	$(init);
})();
// </nowiki>