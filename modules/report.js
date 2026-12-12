// <nowiki>
(function () {
	function notiOK(msg){ mw.notify ? mw.notify(msg, { type: 'success' }) : alert('🟢 ' + msg); }
    function notiWARN(msg){ mw.notify ? mw.notify(msg, { type: 'warn' }) : alert('⚠️ ' + msg); }
	async function loadSPITemplate(api) {
    	const res = await api.get({
    		action: "query",
    		titles: "Wikipedia:Investigasi pengguna siluman/IPS/Form.json",
    		prop: "revisions",
    		rvprop: "content",
    		rvslots: "main",
    		format: "json"
    	});
    	const page = Object.values(res.query.pages)[0];
    	if (!page.revisions) throw new Error("Templat JSON tidak ditemukan");
    	return JSON.parse(page.revisions[0].slots.main['*']);
    }
    const FT = window.FoxTools || {};
    const module = {
        name: "Report",
        init() {
            mw.util.addPortletLink(
                "p-tb",
                "#",
                "Lapor (FT)",
                "t-ft-report",
                "Lapor pengguna",
                "l"
            ).addEventListener("click", () => this.openPanel());
        },
        async openPanel() {
            let options;
            try {
                options = await FT.loadModuleData("report", ["types"]);
            } catch (error) {
                console.error(`[${FT.ads}] Unable to open report dialog:`, error);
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
                    <h3><big>🦊 FoxTools: Lapor</big></h3>
                </div>
                <br>
                <div id="fox-content"></div>
                `;
                document.body.appendChild(panel);
                document.getElementById("fox-close").addEventListener("click", () => {
                    panel.remove();
                });
            }
            const konten = document.getElementById("fox-content");
            konten.innerHTML = `
                <div class="fox-card">
                    <p class="fox-muted">Pilih jenis laporan yang ingin dikirim:</p>
                    <div class="fox-row">
                        ${FT.radioOptions(options.types, "fox-radio", options.defaultType)}
                    </div>
                    <hr><br>
                    <div id="fox-form-container"></div>
                </div>
            `;
            renderForm(options.defaultType);
            document.querySelectorAll("input[name='fox-radio']").forEach(radio => {
                radio.addEventListener("change", (e) => renderForm(e.target.value));
            });
            function renderForm(type) {
                const container = document.getElementById("fox-form-container");
                container.innerHTML = "";
                if (type === "vandalisme") return renderVandalForm(container);
                if (type === "nama") return renderNamaForm(container);
                if (type === "siluman") return renderSilumanForm(container);
            }
            function renderVandalForm(container) {
                const relevantUser = mw.config.get("wgRelevantUserName") || "";
                container.innerHTML = `
                    <div>
                        <strong><big><big>WP:IPTV (Vandalisme / spam)</big></big></strong>
                        <br><br>
                        <label><big><b>• Nama pengguna:</b></big></label>
                        <br>
                        <input id="fox-nama-vandal" value="${relevantUser}">
                        <br>
                        <label><big><b>• Alasan:</b></big></label>
                        <br>
                        <textarea id="fox-reason"></textarea>
                        <br><br>
                        <button id="fox-kirim-vandal" class="fox-btn-danger">Kirim</button>
                    </div>
                `;
                document.getElementById("fox-kirim-vandal").onclick = async () => {
                    const nama = document.getElementById("fox-nama-vandal").value.trim();
                    const alasan = document.getElementById("fox-reason").value.trim();
                    if (!nama) return notiWARN("Masukkan nama pengguna!");
                    if (!alasan) return notiWARN("Isi alasan mengapa pengguna tersebut bermasalah!");
                    const page = "Wikipedia:Intervensi pengurus terhadap vandalisme";
                    const laporan = `* {{Vandal-m|${nama}}} — '''Alasan:''' ${alasan} --~~~~`;
                    const api = new mw.Api();
                    try {
                     	const res = await api.get({
                     		action: "query",
                    		prop: "revisions",
                	   		titles: page,
                	   		rvslots: "main",
                    		rvprop: "content",
                			formatversion: 2,
                		});
                		const content = res.query.pages[0].revisions[0].slots.main.content;
                		const updated = content.replace(
                			/(== Laporan ==\n)([\s\S]*?)(?=\n==|$)/,
                			(match, header, body) => `${header}${body.trim()}\n${laporan}\n`
                		);               		
                        await api.postWithEditToken({
                            action: "edit",
                            title: page,
                            text: updated,
                            summary: `Melaporkan [[Istimewa:Kontribusi/${nama}|${nama}]] (${FT.ads || ""})`,
                            tags: "FoxTools"
                        });
                        notiOK("Laporan berhasil dikirim");
                        panel.remove();
                    } catch (e) {
                    	console.error(e);
                        notiWARN("Terjadi kesalahan saat mengirim laporan!");
                    }
                };
            }
            
            function renderNamaForm(container) {
                const relevantUser = mw.config.get("wgRelevantUserName") || "";
                container.innerHTML = `
                    <div>
                        <strong><big><big>WP:UAA (Nama pengguna)</big></big></strong>
                        <br><br>
                        <label><big><b>• Nama pengguna:</b></big></label>
                        <br>
                        <input id="fox-nama-uaa" value="${relevantUser}">
                        <br>
                        <label><big><b>• Alasan:</b></big></label>
                        <br>
                        <textarea id="fox-reason"></textarea>
                        <br><br>
                        <button id="fox-kirim-uaa" class="fox-btn-danger">Kirim</button>
                    </div>
                `;
                document.getElementById("fox-kirim-uaa").onclick = async () => {
                    const nama = document.getElementById("fox-nama-uaa").value.trim();
                    const alasan = document.getElementById("fox-reason").value.trim();
                    if (!nama) return notiWARN("Masukkan nama pengguna!");
                    if (!alasan) return notiWARN("Isi alasan mengapa pengguna tersebut bermasalah!");
                    const page = "Wikipedia:Permintaan perhatian nama pengguna";
                    const laporan = `* {{User-uaa|${nama}}} — '''Alasan:''' ${alasan} --~~~~`;
                    const api = new mw.Api();
                    try {
                        const res = await api.get({
                            action: "query",
                            prop: "revisions",
                            titles: page,
                            rvslots: "main",
                            rvprop: "content",
                            formatversion: 2,
                        });
             	   		const content = res.query.pages[0].revisions[0].slots.main.content;
             	   		const updated = content.replace(
            	   			/(== Dilaporkan oleh pengguna terdaftar ==\n)([\s\S]*?)(?=\n==|$)/,
             	   			(match, header, body) => `${header}${body.trim()}\n${laporan}\n`
             	   		);
                        await api.postWithEditToken({
                            action: "edit",
                            title: page,
                            text: updated,
                            summary: `Melaporkan [[Istimewa:Kontribusi/${nama}|${nama}]] (${FT.ads || ""})`,
                            tags: "FoxTools"
                        });
                        notiOK("Laporan berhasil dikirim");
                        panel.remove();
                    } catch (e) {
                        console.error(e);
                        notiWARN("Terjadi kesalahan saat mengirim laporan!");
                    }
                };
            }

            function renderSilumanForm(container) {
                const relevantUser = mw.config.get("wgRelevantUserName") || "";
                container.innerHTML = `
                    <div>
                        <b><big><big>WP:IPS (Siluman / boneka)</big></big></b>
                        <br><br>
                        <label><big><b>• Nama pengendali / induk siluman:</b></big></label>
                        <br>
                        <input id="fox-nama-induk" type="text" value="${relevantUser}">
                        <br>
                        <label><big><b>• Daftar akun siluman:</b></big></label>
                        <br>
                        <div id="fox-sock-list">
                            <input class="fox-sock" type="text"><br>
                        </div>
                        <button id="fox-tambah-sock">+ Tambahkan</button>
                        <br>
                        <label><big><b>• Bukti:</b></big></label>
                        <br>
                        <textarea id="fox-evidence"></textarea>
                        <br><br>
                        <button id="fox-kirim-siluman" class="fox-btn-danger">Kirim</button>
                    </div>
                `;
                document.getElementById("fox-tambah-sock").onclick = () => {
                    const list = document.getElementById("fox-sock-list");
                    const input = document.createElement("input");
                    input.className = "fox-sock";
                    input.type = "text";
                    input.style = "width:95%";
                    list.appendChild(input);
                    list.appendChild(document.createElement("br"));
                };
                document.getElementById("fox-kirim-siluman").onclick = async () => {
                    const induk = document.getElementById("fox-nama-induk").value.trim();
                    const sockInputs = Array.from(document.querySelectorAll(".fox-sock"))
                        .map(i => i.value.trim())
                        .filter(Boolean);
                    const evidence = document.getElementById("fox-evidence").value.trim();
                    if (!induk || sockInputs.length === 0)
                        return notiWARN("Masukkan nama pengendali dan minimal satu akun siluman!");

                    const api = new mw.Api();
                    const halamanSPI = `Wikipedia:Investigasi pengguna siluman/${induk}`;
                    let sockParams = "";
                    sockInputs.forEach((nama) => {
                        sockParams += `|${nama}`;
                    });
                    const tplData = await loadSPITemplate(api);
                    const templatSPI = tplData.case_template
                    .replace(/\$controller/g, induk)
                    .replace(/\$socks/g, sockParams)
                    .replace(/\$evidence/g, evidence || "");
                    try {
                        const pageCheck = await api.get({ action: "query", titles: halamanSPI, format: "json" });
                        const pageId = Object.keys(pageCheck.query.pages)[0];
                        const pageExists = pageId !== "-1";
                        if (!pageExists) {
                            await api.postWithEditToken({
                                action: "edit",
                                title: halamanSPI,
                                text: templatSPI,
                                summary: `Membuat laporan baru untuk [[Istimewa:Kontribusi/${induk}|${induk}]] (${FT.ads || ""})`,
                                tags: "FoxTools"
                            });
                            notiOK(`Halaman investigasi baru dibuat untuk ${induk}`);
                        } else {
                            await api.postWithEditToken({
                                action: "edit",
                                title: halamanSPI,
                                appendtext: `\n${templatSPI}`,
                                summary: `Menambahkan laporan baru untuk [[Istimewa:Kontribusi/${induk}|${induk}]] (${FT.ads || ""})`,
                                tags: "FoxTools",
                            });
                            notiOK(`Laporan berhasil ditambahkan ke halaman investigasi ${induk}`);
                        }
                        panel.remove();
                    } catch (e) {
                        console.error(e);
                        notiWARN("Terjadi kesalahan saat mengirim laporan SPI.");
                    }
                };
            }
        }
    };
    FT.register && FT.register("Report", module);
})();
// </nowiki>