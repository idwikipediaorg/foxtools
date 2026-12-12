// <nowiki>
(function () {
	if (mw.config.get("wgCanonicalSpecialPageName") !== "Contributions") return;
	const sysop = mw.config.get("wgUserGroups").includes("sysop");
	if (!sysop) return;
	function notiOK(msg){ mw.notify ? mw.notify(msg, { type: 'success' }) : alert('🟢 ' + msg); }
    function notiWARN(msg){ mw.notify ? mw.notify(msg, { type: 'warn' }) : alert('⚠️ ' + msg); }
	const minerva = mw.config.get("skin") === "minerva";
	const user = mw.config.get('wgRelevantUserName');
	const FT = window.FoxTools;
	const module = {
		name: "Block",
		init() {
			if (minerva) {
		    	const button = document.createElement('div');
	    		button.textContent = 'Blokir (FT)';
		    	button.className = 'fox-minerva-action';
    			document.body.appendChild(button);
    			button.onclick = async () => (this.openPanel());
			} else {
				mw.util.addPortletLink(
    		    	"p-tb",
    		    	"#",
    		    	"Blokir (FT)",
    		    	"t-ft-up",
    		    	"Blokir pengguna ini",
					"b"
    			).addEventListener("click", () => this.openPanel());
			}
		},
		async openPanel() {
			let options;
			try {
				options = await FT.loadModuleData("block", ["reasons", "durations"]);
			} catch (error) {
				console.error(`[${FT.ads}] Unable to open block dialog:`, error);
				return;
			}
			function mapExpiryToTemplate(expiry) {
				expiry = expiry.trim().toLowerCase();
				if (["indef", "infinite", "infinity", "never"].includes(expiry)) {
					return { indef: true, time: "" };
				}
				const patterns = [
					{ regex: /^(\d+)\s*hour/,   unit: "jam" },
					{ regex: /^(\d+)\s*day/,    unit: "hari" },
					{ regex: /^(\d+)\s*week/,   unit: "minggu" },
					{ regex: /^(\d+)\s*month/,  unit: "bulan" },
					{ regex: /^(\d+)\s*year/,   unit: "tahun" }
				];
				for (const p of patterns) {
					const match = expiry.match(p.regex);
					if (match) {
						return {
							indef: false,
							time: `${match[1]} ${p.unit}`
						};
					}
				}
				return { indef: false, time: expiry };
			}
			let panel = document.getElementById("fox-panel");
            if (!panel) {
                panel = document.createElement("div");
                panel.id = "fox-panel";
                panel.innerHTML = `
                    <div class="fox-header">
                        <div class="ft-dots">
                            <div class="dot yellow"></div>
                            <div class="dot green"></div>
                            <div class="dot red"></div>
                        </div>
                        <div class="fox-close-wrap">
                            <button id="fox-close">×</button>
                        </div>
                        <br>
                        <h3><big>🦊 FoxTools: Blokir</big></h3>
                    </div>
                    <br>
                    <div class="fox-card">
                        <div id="fox-content"></div>
                    </div>
                `;
                document.body.appendChild(panel);
                document.getElementById("fox-close").addEventListener("click", () => panel.remove());
            }
            const konten = document.getElementById("fox-content");
            konten.innerHTML = `
                <label><big><big><strong>${user}</strong></big></big></label>
                <br><br>
                <label><big><b>• Alasan pemblokiran:</b></big></label>
                <br><br>
                <div class="fox-radio-scroll">
                    ${FT.radioOptions(options.reasons, "reason", options.defaultReason)}
                </div>
                <br>
                <label><big><b>• Catatan tambahan:</b></big></label><br><label class="fox-muted"><small><b>(opsional)</b></small></label>
                <br>
                <textarea id="fox-comment"></textarea>
                <br>
                <label><big><b>• Durasi pemblokiran:</b></big></label>
                <br><br>
                <div class="fox-radio-scroll">
                    ${FT.radioOptions(options.durations, "expiry", options.defaultDuration)}
                </div>
                <br>
                <input id="fox-autoblock" type="checkbox" checked> Blokir alamat IP yang terakhir dipakai</label>
                <br>
                <input id="fox-nocreate" type="checkbox" checked> Matikan pembuatan akun</label>
                <br>
                <input id="fox-nousertalk" type="checkbox"> Blokir halaman pembicaraan</label>
                <br>
                <input id="fox-noemail" type="checkbox"> Blokir surel</label>
                <br>
                <hr>
                <input id="fox-notice" type="checkbox" checked> Beritahu pengguna</label>
                <br>
                <br>
                <button id="block-apply" class="fox-btn-danger">Terapkan</button>
            `;
            document.getElementById("block-apply").onclick = async () => {
            	const api = new mw.Api();
            	const reasonselect = document.querySelector('input[name="reason"]:checked');
            	const comment = document.getElementById('fox-comment');
            	const expiryselect = document.querySelector('input[name="expiry"]:checked');
             	let expiry = expiryselect ? expiryselect.value : '';
		    	let reason = reasonselect.value;
		    	if (comment && comment.value.trim() !== '') {
		    		reason += `: ${comment.value.trim()}`;
		    	}
		    	const autoblock = document.getElementById('fox-autoblock').checked ? 1 : undefined;
		    	const nocreate = document.getElementById('fox-nocreate').checked ? 1 : undefined;
		    	const nousertalk  = document.getElementById('fox-nousertalk').checked;
		    	const noemail  = document.getElementById('fox-noemail').checked  ? 1 : undefined;
		    	const talknote = document.getElementById('fox-notice').checked;
		    	try {
		    		const payload = {
		    			action: 'block',
		    			user,
		    			expiry,
		    			reason,
		    			tags: 'FoxTools'
		    		};
		    		if (document.getElementById('fox-autoblock').checked) payload.autoblock = true;
		    		if (document.getElementById('fox-nocreate').checked) payload.nocreate = true;
		    		if (!nousertalk) payload.allowusertalk = true;
		    		if (document.getElementById('fox-noemail').checked) payload.noemail = true;
		    		await api.postWithToken('block', payload);
		    		if (talknote) {
		    			const exp = mapExpiryToTemplate(expiry);
		    			let templatetext = "";
		    			const notalkparam = nousertalk ? "|notalk=yes" : "";
		    			if (exp.indef) {
		    				templatetext = `== Pemberitahuan pemblokiran selamanya ==\n{{subst:uw-block|indef=yes${notalkparam}|reason=${reasonselect.value}|sig=yes}}`;
		    				api.postWithEditToken({
		    			    	action: 'edit',
		    	     			title: 'User talk:' + user,
		    	    			text: templatetext,
		    		    		summary: `Anda diblokir selamanya dari penyuntingan karena ${reasonselect.value} (${FT.ads})`,
		    		    		minor: true,
		    	    			tags: 'FoxTools'
		    	    		});
		    			} else {
		    				templatetext = `{{subst:uw-block|time=${exp.time}${notalkparam}|reason=${reasonselect.value}|sig=yes}}`;
		    				api.postWithEditToken({
		    	    			action: 'edit',
		    	    			title: 'User talk:' + user,
		    	    			section: 'new',
		    		    		sectiontitle: `Pemberitahuan pemblokiran selama ${exp.time}`,
		    		    		summary: `Anda diblokir selama ${exp.time} dari penyuntingan karena ${reasonselect.value} (${FT.ads})`,
		    		    		text: templatetext,
		    		    		minor: true,
		    	    			tags: 'FoxTools'
		    	    		});
		    			}
		    		}
		    		notiOK(`${user} berhasil diblokir dari penyuntingan`);
		    		panel.remove();
		    	} catch (e) {
		    		notiWARN('Terjadi kesalahan ketika memblokir pengguna!');
		    		panel.remove();
		    	}
            };
		}
	};
	FT.register && FT.register("Block", module);
})();
// </nowiki>