// <nowiki>
(function () {
	if (mw.config.get("wgNamespaceNumber") < 0) return;
	function notiOK(msg){ mw.notify ? mw.notify(msg, { type: 'success' }) : alert('🟢 ' + msg); }
    function notiWARN(msg){ mw.notify ? mw.notify(msg, { type: 'warn' }) : alert('⚠️ ' + msg); }
	const FT = window.FoxTools;
	const isSysop = mw.config.get("wgUserGroups").includes("sysop");
	const module = {
		name: "Protect",
		init() {
			mw.util.addPortletLink(
				"p-tb",
				"#",
				"Lindungi (FT)",
				"t-ft-protect",
				"Lindungi halaman ini",
				"h"
			).addEventListener("click", () => this.openPanel());
		},
		async openPanel() {
			let options;
			if (isSysop) {
				try {
					options = await FT.loadModuleData("protect", ["durations"]);
				} catch (error) {
					console.error(`[${FT.ads}] Unable to open protection dialog:`, error);
					return;
				}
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
                	<h3><big>🦊 FoxTools: Lindungi Halaman</big></h3>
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
           	konten.innerHTML = "";
           	if (isSysop) {
           		const page = mw.config.get('wgPageName').replace(/_/g, ' ');
             	konten.innerHTML = `
             	<label><big><big><strong>${page}</strong></big></big></label>
             	<br><br>
             	<label><big><b>• Jenis proteksi:</b></big></label>
             	<br>
             	<input id="edit" type="checkbox" checked> Penyuntingan</label>
             	<br>
             	<input id="move" type="checkbox" checked> Pemindahan</label>
             	<br>
             	<input id="create" type="checkbox"> Pembuatan</label>
             	<br>
             	<label><big><b>• Tingkat pelindungan:</b></big></label>
             	<br>
              	<label><input type="radio" name="level" value="" checked>Tidak ada</label>
              	<br>
               	<label><input type="radio" name="level" value="autoconfirmed">Semi (Terkonfirmasi otomatis)</label>
               	<br>
               	<label><input type="radio" name="level" value="extendedconfirmed">Lanjutan (Terkonfirmasi lanjutan)</label>
               	<br>
               	<label><input type="radio" name="level" value="sysop">Penuh (Pengurus)</label>
               	</div>
               	<br>
               	<label><big><b>• Durasi pelindungan:</b></big></label><br><label class="fox-muted"><small><b>(Opsional jika memilih tingkat pelindungan "tidak ada")</b></small></label>
               	<br>
               	<div class="fox-radio-scroll">
                  	${FT.radioOptions(options.durations, "expiry", options.defaultDuration)}
                </div>
                <br>
             	<label><big><b>• Alasan:</b></big></label>
             	<br>
             	<textarea id="reason"></textarea>
             	<br>
             	<br>
             	<button id="fox-protect-exec" class="fox-btn-danger">Lindungi</button>
             	`;
             	document.getElementById("fox-protect-exec").onclick = () => {
                 	 const levelSelect = document.querySelector('input[name="level"]:checked');
             		 let level = levelSelect ? levelSelect.value : '';
             		 const protections = [];
             		 if (document.getElementById('edit').checked) protections.push(`edit=${level}`);
             		 if (document.getElementById('move').checked) protections.push(`move=${level}`);
             		 if (document.getElementById('create').checked) protections.push(`create=${level}`);
             		 const expirySelect = document.querySelector('input[name="expiry"]:checked');
             		 let expiry = expirySelect ? expirySelect.value : '';
             		 const reason = document.getElementById('reason').value;
             		 if (!reason) return notiWARN("Masukkan alasan pelindungan!");
             		 const reasons = `${reason} (${FT.ads})`;        
             		 const api = new mw.Api();
             		 api.postWithToken('csrf', {
             		 	action: 'protect',
             		 	title: page,
             		 	protections: protections.join('|'),
             		 	expiry: expiry,
             		 	reason: reasons,
             		 	watchlist: 'nochange',
             		 	tags: 'FoxTools'
             		 });
                     notiOK("Pelindungan halaman berhasil diterapkan");
                     panel.remove();
             	};
           	} else {
           		const page = mw.config.get('wgPageName').replace(/_/g, ' ');
             	konten.innerHTML = `
               	<label><big><big><strong>${page}</strong></big></big></label>
           	    <br><br>
             	<label><big><b>• Alasan:</b></big></label>
             	<br>
             	<textarea id="reason"></textarea>
             	<br>
             	<br>
             	<button id="fox-pph-request" class="fox-btn-danger">Kirim</button>
             	`;
             	document.getElementById("fox-pph-request").onclick = () => {
             		const reason = document.getElementById('reason').value.trim();
             		if (!reason) return notiWARN("Masukkan alasan!");
             		const report = `\n{{subst:Wikipedia:Permintaan pelindungan halaman/Peningkatan/baru|halaman=${page}|alasan=${reason}}}`;
             		const api =	new mw.Api();
             		api.postWithToken('csrf', {
             			action: 'edit',
             			title: 'Wikipedia:Permintaan_pelindungan_halaman/Peningkatan',
             			appendtext: report,
             			summary: `Meminta pelindungan halaman untuk [[${page}]] (${FT.ads})`,
             			tags: `FoxTools`
             		});
             		notiOK("Permintaan pelindungan halaman berhasil dikirim!");
             		panel.remove();
             	};
           	}
		}
	};
	FT.register && FT.register("Protect", module);
})();
// </nowiki>