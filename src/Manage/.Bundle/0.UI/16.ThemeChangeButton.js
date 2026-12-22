/**
 * Button that switches between light and dark interface themes and remembers the choice
 * @class
 * @extends Colibri.UI.SimpleButton
 * @memberof App.Modules.Manage
 */
App.Modules.Manage.ThemeChangeButton = class extends Colibri.UI.SimpleButton {

    /**
     * Local storage key that keeps the selected theme.
     * @type {string}
     * @static
     */
    static get StorageKey() {
        return 'manage-theme';
    }

    /**
     * Previous local storage key used by MainFrame.
     * @type {string}
     * @static
     */
    static get LegacyStorageKey() {
        return 'mainframe-theme';
    }

    /**
     * @constructor
     * @param {string} name name of component
     * @param {Element|Colibri.UI.component} container container of component
     */
    constructor(name, container) {
        super(name, container);
        this.AddClass('app-modules-manage-themechangebutton');

        this.AddHandler('Clicked', this.__thisClicked);

        this._applyTheme(App.Modules.Manage.ThemeChangeButton.IsDarkSaved());
    }

    /**
     * Returns whether the saved (or current) theme is dark.
     * @public
     * @static
     * @return {boolean}
     */
    static IsDarkSaved() {
        const saved = window.localStorage.getItem(App.Modules.Manage.ThemeChangeButton.StorageKey) ??
            window.localStorage.getItem(App.Modules.Manage.ThemeChangeButton.LegacyStorageKey);
        return saved === 'dark' || (saved !== 'light' && document.body.classList.contains('prefer-dark'));
    }

    /**
     * Applies the theme and updates the button to show the alternative mode.
     * @private
     * @ignore
     * @param {boolean} isDark Whether the dark theme is active.
     * @return {void}
     */
    _applyTheme(isDark) {
        App.SetTheme(isDark ? 'dark' : 'light');
        const title = isDark ? '#{manage-themechangebutton-light}' : '#{manage-themechangebutton-dark}';
        this.icon = isDark ? 'Colibri.UI.LightThemeIcon' : 'Colibri.UI.DarkThemeIcon';
        this.container.title = title;
        this.container.setAttribute('aria-label', title);
        this.container.setAttribute('aria-pressed', String(isDark));
    }

    /**
     * Switches the current theme and remembers it for future visits.
     * @private
     * @ignore
     * @param {Colibri.Events.Event} event event object
     * @param {*} args event arguments
     * @return {void}
     */
    __thisClicked(event, args) {
        const isDark = !document.body.classList.contains('prefer-dark');
        this._applyTheme(isDark);
        window.localStorage.setItem(App.Modules.Manage.ThemeChangeButton.StorageKey, isDark ? 'dark' : 'light');
    }

}
