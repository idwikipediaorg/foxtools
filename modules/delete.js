// <nowiki>
(function () {
	if (mw.config.get("wgNamespaceNumber") < 0) return;
	function notiOK(msg){ mw.notify ? mw.notify(msg, { type: 'success' }) : alert('🟢 ' + msg); }
    function notiWARN(msg){ mw.notify ? mw.notify(msg, { type: 'warn' }) : alert('⚠️ ' + msg); }
	const FT = window.FoxTools;
	const isSysop = mw.config.get("wgUserGroups").includes("sysop");
	const module = {
		name: "Delete",
		init() {
			mw.util.addPortletLink(
				"p-tb",
				"#",
				"Hapus (FT)",
				"t-ft-delete",
				"Penghapusan cepat",
				"k"
			).addEventListener("click", () => this.openPanel());
		},
		async openPanel() {
			let deleteOptions;
			try {
				deleteOptions = await FT.loadModuleData("delete", [
					"reasons.generalCodes",
					"reasons.otherCodes",
					"reasons.combinedCodes",
					"reasons.generalText",
					"reasons.otherText",
					"reasons.combinedText"
				]);
			} catch (error) {
				return;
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
                 	<h3><big>🦊 FoxTools: Hapus Halaman</big></h3>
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
            function renderUmumDelete(container) {
                container.innerHTML = `
                <div class="fox-radio-scroll">
                    ${FT.radioOptions(deleteOptions.reasons.generalCodes, "reason", deleteOptions.defaults.generalCodes)}
                </div>
                `;
            }
            function renderLainDelete(container) {
                container.innerHTML = `
                <div class="fox-radio-scroll">
                    ${FT.radioOptions(deleteOptions.reasons.otherCodes, "reason", deleteOptions.defaults.otherCodes)}
                </div>
                `;
            }
            function renderGabunganDelete(container) {
                container.innerHTML = `
                <div class="fox-radio-scroll">
                    ${FT.radioOptions(deleteOptions.reasons.combinedCodes, "reason", deleteOptions.defaults.combinedCodes)}
                </div>
                `;
            }
            function renderUmum(container) {
                container.innerHTML = `
                <div class="fox-radio-scroll">
                    ${FT.radioOptions(deleteOptions.reasons.generalText, "reason", deleteOptions.defaults.generalText)}
                </div>
                `;
            }
            function renderLain(container) {
                container.innerHTML = `
                <div class="fox-radio-scroll">
                    ${FT.radioOptions(deleteOptions.reasons.otherText, "reason", deleteOptions.defaults.otherText)}
                </div>
                `;
            }
            function renderGabungan(container) {
                container.innerHTML = `
                <div class="fox-radio-scroll">
                    ${FT.radioOptions(deleteOptions.reasons.combinedText, "reason", deleteOptions.defaults.combinedText)}
                </div>
                `;
            }
           	function renderForm(type) {
                const container = document.getElementById("fox-form-container");
                container.innerHTML = "";
                if (type === "umumdelete") return renderUmumDelete(container);
                if (type === "laindelete") return renderLainDelete(container);
                if (type === "gabungandelete") return renderGabunganDelete(container);
                if (type === "umum") return renderUmum(container);
                if (type === "lain") return renderLain(container);
                if (type === "gabungan") return renderGabungan(container);
            }
            function codesToFullText(codeStr) {
            	if (!codeStr) return "";
            	const codes = codeStr.split("|");
            	const texts = codes.map(c => deleteOptions.fullTextByCode[c] || c);
            	if (texts.length <= 1) return texts[0];
            	return texts.slice(0, -1).join(", ") + " dan " + texts.slice(-1);
            }
         	if (isSysop) {
  	       		const page = mw.config.get('wgPageName').replace(/_/g, ' ');
         		konten.innerHTML = `
         		<label><big><big><strong>${page}</strong></big></big></label>
             	<br><br>
             	<label><big><b>• Alasan penghapusan:</b></big></label>
             	<div class="fox-row">
                    <label><input type="radio" name="fox-radio" value="umum" checked> Alasan umum</label>
                    <label><input type="radio" name="fox-radio" value="lain"> Alasan lain</label>
                    <label><input type="radio" name="fox-radio" value="gabungan"> Alasan gabungan</label>
                </div>
                <div id="fox-form-container"></div>
                <br>
             	<label><big><b>• Komentar penghapusan:</b></big></label><br><label class="fox-muted"><small><b>(Opsional)</b></small></label>
             	<br>
             	<textarea id="comment"></textarea>
             	<br>
             	<input id="talk" type="checkbox"> Hapus pembicaraan terkait</label>
             	<br>
             	<input id="user" type="checkbox" checked> Peringati pembuat halaman</label>
             	<br>
             	<br>
             	<button id="fox-delete-exec" class="fox-btn-danger">Hapus</button>
             	`;
             	renderForm("umum");
             	document.querySelectorAll("input[name='fox-radio']").forEach(radio => {
             		radio.addEventListener("change", (e) => renderForm(e.target.value));
             	});
             	document.getElementById("fox-delete-exec").onclick = async () => {
             		const reasonSelect = document.querySelector('input[name="reason"]:checked');
             		let reason = reasonSelect ? reasonSelect.value : '';
             		const comment  = document.getElementById('comment');
             		const talkCheck = document.getElementById('talk').checked;
             		const userNotify = document.getElementById('user').checked;
             		if (comment && comment.value.trim() !== '') {
             			reason += `: ${comment.value.trim()}`;
             		}
               		const api = new mw.Api();
               		const creatorQuery = await api.get({
                 		action: 'query',
                		prop: 'revisions',
               			titles: page,
           				rvlimit: 1,
                		rvprop: 'user',
                		rvdir: 'newer',
                		formatversion: 2
                	});
                	const creator = creatorQuery.query.pages[0].revisions?.[0]?.user;
             		await api.postWithToken('csrf', {
             			action: 'delete',
             			title: page,
             			reason: reason + ` (${FT.ads})`,
             			tags: 'FoxTools'
             		});
             		if (talkCheck) {
             			const talkTitle = mw.Title.newFromText(page).getTalkPage().getPrefixedText();
             			const talkInfo = await api.get({ action: 'query', titles: talkTitle });
             			const talkPageExists = !Object.values(talkInfo.query.pages)[0].missing;
             			if (talkPageExists) {
             				await api.postWithToken('csrf', {
             					action: 'delete',
             					title: talkTitle,
             					reason: `Menghapus halaman pembicaraan dari ${page} (${FT.ads})`,
             					tags: 'FoxTools'
             				});
             			} else {
             				notiWARN(`Gagal menghapus halaman pembicaraan ${page}! Halaman sudah tidak ada.`);
             			}
             		}
             		if (userNotify) {
                    	const talkUserPage = `User talk:${creator}`;
                   		const text = `Halaman berjudul [[${page}]] telah dihapus berdasarkan kebijakan penghapusan cepat Wikipedia, secara khusus dengan alasan:\n\n<blockquote>${reasonSelect.value.trim()}</blockquote>\n\nMenurut [[Wikipedia:Kriteria penghapusan cepat|kriteria penghapusan cepat]], halaman yang memenuhi beberapa ketentuan dapat dihapus kapan saja dan tanpa peringatan.`;
               			const template = `\n{{subst:Db-deleted|target=${page}|text=${text}}} --~~~~`;
               			await api.postWithToken('csrf', {
           	    	   		action: 'edit',
               	   			title: talkUserPage,
           	    			appendtext: template,
               				summary: `Pemberitahuan penghapusan ${page} (${FT.ads})`,
              				minor: true,
              				tags: 'FoxTools'
             	   		});
             		}
               		notiOK(`${page} berhasil dihapus!`);
             		panel.remove();
             	};
         	} else {
  	       		const page = mw.config.get('wgPageName').replace(/_/g, ' ');
         		konten.innerHTML = `
         		<label><big><big><strong>${page}</strong></big></big></label>
             	<br>
             	<label><big><b>• Alasan penghapusan:</b></big></label>
             	<div class="fox-row">
                    <label><input type="radio" name="fox-radio" value="umumdelete" checked> Alasan umum</label>
                    <label><input type="radio" name="fox-radio" value="laindelete"> Alasan lain</label>
                    <label><input type="radio" name="fox-radio" value="gabungandelete"> Alasan gabungan</label>
                </div>
                <div id="fox-form-container"></div>
                <br>
             	<input id="user" type="checkbox" checked> Peringati pembuat halaman</label>
             	<br>
             	<br>
             	<button id="fox-delete-exec" class="fox-btn-danger">Tandai</button>
             	`;
             	renderForm("umumdelete");
             	document.querySelectorAll("input[name='fox-radio']").forEach(radio => {
             		radio.addEventListener("change", (e) => renderForm(e.target.value));
             	});
             	document.getElementById("fox-delete-exec").onclick = async () => {
             		const codeSelect = document.querySelector('input[name="reason"]:checked');
             		let code = codeSelect ? codeSelect.value : '';
             		const userNotify = document.getElementById('user').checked;
       		        const fulltext = codesToFullText(code);
       		        const wikitext = `{{Db|${code}}}\n`;
       		        const api = new mw.Api();
       		        await api.postWithToken('csrf', {
       		        	action: 'edit',
       		        	title: page,
       		        	prependtext: wikitext,
       		        	summary: `Meminta penghapusan cepat (${FT.ads})`,
       		        	tags: `FoxTools`
       		        });
       		        if (userNotify) {
               			const creatorQuery = await api.get({
               				action: 'query',
               				prop: 'revisions',
               				titles: page,
               				rvlimit: 1,
               				rvprop: 'user',
               				rvdir: 'newer',
               				formatversion: 2
               			});
               			const creator = creatorQuery.query.pages[0].revisions?.[0]?.user;
                   		const talkUserPage = `User talk:${creator}`;
               			const template = `\n{{subst:Db-reason-notice|1=${page}|2=${fulltext}}} --~~~~`;
               			await api.postWithToken('csrf', {
                 	   		action: 'edit',
               	   			title: talkUserPage,
             	   			appendtext: template,
               				summary: `Nominasi penghapusan cepat [[${page}]] (${FT.ads})`,
             	   			minor: true,
                			tags: 'FoxTools'
             	   		});
             		}
       		        notiOK(`${page} berhasil ditandai untuk penghapusan cepat!`);
       		        panel.remove();
             	};
         	}
		}
	};
	FT.register && FT.register("Delete", module);
})();
// </nowiki>