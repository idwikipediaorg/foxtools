// <nowiki>
(function () {
	const autoconfirmed = mw.config.get("wgUserGroups").includes("autoconfirmed");
	const confirmed = mw.config.get('wgUserGroups').includes("confirmed");
	if (!autoconfirmed && !confirmed) return;
    function notiOK(msg){ mw.notify ? mw.notify(msg, { type: 'success' }) : alert('🟢 ' + msg); }
	const prefads = `[[WP:FT|FT]]`;
    const FT = window.FoxTools;
    const module = {
        name: "Preference",
        init() {
            mw.util.addPortletLink(
                "p-tb",
                "#",
                "Preferensi (FT)",
                "t-ft-preferences",
                "Preferensi FoxTools",
                "p"
            ).addEventListener("click", () => this.openPanel());
        },
        openPanel() {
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
                    <h3><big>🦊 FoxTools: Preferensi</big></h3>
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
            <p>Selamat datang di Preferensi FoxTools!</p>
            <label><big><b>• Iklan ringkasan suntingan:</b></big></label>
            <br>
            <input type="text" id="pref-ads" value="${FT.userConfig.ads || ''}">
            <br>
            <label><big><b>• Daftar modul yang diaktifkan:</b></big></label>
            <br>
            <div id="pref-modules" class="fox-row"></div>
            <br>
            <br>
            <button id="pref-apply" class="fox-btn-progressive">Terapkan</button>
            <button id="pref-reset" class="fox-btn-danger">Setelan pabrik</button>
            `;
            const modulesDiv = document.getElementById("pref-modules");
            const allModules = ["Report", "Protect", "Delete", "Block", "Rollback"];
            const activeModules = FT.userConfig.modules || [];
            allModules.forEach(mod => {
                const checked = activeModules.includes(mod) ? 'checked' : '';
                const label = document.createElement('label');
                label.innerHTML = `<input type="checkbox" class="pref-module" value="${mod}" ${checked}> ${mod}`;
                modulesDiv.appendChild(label);
            });
            document.getElementById("pref-apply").onclick = async () => {
                const adsInput = document.getElementById("pref-ads").value.trim();
                const selectedModules = Array.from(document.querySelectorAll(".pref-module"))
                    .filter(chk => chk.checked)
                    .map(chk => chk.value);
                FT.userConfig.ads = adsInput || FT.userConfig.ads;
                FT.userConfig.modules = selectedModules.length ? selectedModules : FT.userConfig.modules;
                const api = new mw.Api();
                api.postWithToken("csrf", {
                    action: "edit",
                    title: `User:${mw.config.get("wgUserName")}/Preferensi-FoxTools.json`,
                    text: JSON.stringify(FT.userConfig, null, 2),
                    summary: `Memperbarui preferensi FoxTools (${prefads})`,
                    tags: "FoxTools",
                    minor: true
                });
                FT.ads = FT.userConfig.ads;
                notiOK("Preferensi berhasil disimpan!");
                panel.remove();
            };
            document.getElementById("pref-reset").onclick = async () => {
                const defaultPrefs = {
                    ads: "[[WP:FT|FT]]",
                    modules: allModules
                };
                FT.userConfig = defaultPrefs;
                FT.ads = defaultPrefs.ads;
                document.getElementById("pref-ads").value = FT.ads;
                document.querySelectorAll(".pref-module").forEach(chk => chk.checked = true);
                const api = new mw.Api();
                api.postWithToken("csrf", {
                    action: "edit",
                    title: `User:${mw.config.get("wgUserName")}/Preferensi-FoxTools.json`,
                    text: JSON.stringify(defaultPrefs, null, 2),
                    summary: `Reset preferensi FoxTools ke setelan pabrik (${prefads})`,
                    tags: "FoxTools",
                    minor: true
                });
                notiOK("Preferensi direset ke setelan pabrik.");
                panel.remove();
            };     
        }
    };
    FT.register && FT.register("Preference", module);
})();
// </nowiki>