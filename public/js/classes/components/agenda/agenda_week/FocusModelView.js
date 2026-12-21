
export class FocusModalView {

    constructor(dateModel) {
        this.dateModel = dateModel;
    }

    render(task) {
        this.renderModal(task, ".modalFocus", "");
    }

    renderMobile(task) {
        this.renderModal(task, ".modalFocus2", "2");
    }

    renderModal(task, selector, suffix) {
        const el = document.querySelector(selector);
        if (!el) return;

        const isRevision = task.type === "spaced_repetition";

        const labels = {
            tasks: "Tâche",
            movies: "Film",
            courses: "Courses",
            rdvs: "Rendez-vous",
            events: "Événement",
            projets: "Projet",
            spaced_repetition: "Révision"
        };

        const category = labels[task.type] || task.type || "Événement";

        const node = (tag, className = "", content) => {
            const element = document.createElement(tag);

            if (className) element.className = className;
            if (content !== undefined) element.textContent = content;

            return element;
        };

        // === MODAL ===

        const modalContent = node(
            "div",
            "modalContent focusModalV2"
        );

        modalContent.dataset.id = task.id;
        modalContent.dataset.type = task.type;

        modalContent.setAttribute("role", "dialog");
        modalContent.setAttribute("aria-modal", "true");
        modalContent.setAttribute(
            "aria-label",
            `Détail : ${task.name || category}`
        );

        // === HEADER ===

        const header = node("div", "modalContent__header");

        const headerTitle = node("div", "focusModalV2__heading");

        const headerIcon = node("i", "fa-solid fa-list-ul");
        headerIcon.setAttribute("aria-hidden", "true");

        headerTitle.append(
            headerIcon,
            node(
                "span",
                "",
                isRevision
                    ? "Détail de la révision"
                    : "Détail de la tâche"
            )
        );

        const headerActions = node(
            "div",
            "focusModalV2__actions"
        );

        const action = (icon, actionClass, label) => {
            const element = node(
                "i",
                `fa-solid ${icon} ${actionClass}${suffix} focusModalV2__action`
            );

            element.setAttribute("role", "button");
            element.setAttribute("tabindex", "0");
            element.setAttribute("aria-label", label);
            element.title = label;

            element.addEventListener("keydown", (event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    element.click();
                }
            });

            return element;
        };

        headerActions.append(
            action("fa-pencil", "task-update", "Modifier"),
            action("fa-trash-can", "task-delete", "Supprimer"),
            action("fa-xmark", "task-leave", "Fermer")
        );

        header.append(headerTitle, headerActions);

        // === BODY ===

        const body = node("div", "modalContent__body");

        const nameBlock = node(
            "div",
            "modalContent__body__name"
        );

        const boxTitle = node("div", "boxTitle");

        const nameInfo = node(
            "div",
            "focusModalV2__nameInfo"
        );

        // Catégorie

        const typeTitle = node("p", "type-title", category);
        typeTitle.dataset.type = task.type;

        // Titre

        const taskName = node(
            "p",
            "focusTask-title",
            task.name || "Sans titre"
        );

        // Date

        const dateLine = node("p", "focusModalV2__date");

        const dateIcon = node(
            "i",
            "fa-solid fa-calendar-days"
        );

        dateIcon.setAttribute("aria-hidden", "true");

        dateLine.append(
            dateIcon,
            node("span", "", this.formatDate(task.date))
        );

        nameInfo.append(typeTitle, taskName, dateLine);

        nameBlock.append(boxTitle, nameInfo);
        body.append(nameBlock);

        // === DESCRIPTION ===

        if (task.description) {

            const descWrap = node(
                "div",
                "modalContent__body__description"
            );

            const descText = node(
                "div",
                "focusModalV2__descriptionText"
            );

            String(task.description)
                .split("\n")
                .forEach(line => {
                    descText.append(node("p", "", line));
                });

            descWrap.append(
                node("p", "focusModalV2__label", "Description"),
                descText
            );

            body.append(descWrap);
        }

        // === REVIEW TOMORROW ===

        if (!isRevision) {

            const wrapper = node(
                "div",
                "focusModalV2__review"
            );

            const button = node(
                "button",
                "btn-mini btn-task-reviewTomorow",
                "Réviser demain"
            );

            button.type = "button";

            wrapper.append(button);
            body.append(wrapper);
        }

        // === SPACED REPETITION ===

        const spaceRep = node(
            "div",
            "modalContent__body__spaceRepetition"
        );

        body.append(spaceRep);

        // === FORMULAIRE DE MODIFICATION ===

        const footer = node(
            "div",
            "modalContent__footer hidden"
        );

        const form = node("form");

        const field = (labelText, control, id) => {

            const wrapper = node("div");
            const label = node("label", "", labelText);

            if (id) {
                control.id = id;
                label.htmlFor = id;
            }

            wrapper.append(label, control);
            form.append(wrapper);

            return control;
        };

        // Nom

        const nameInput = node("input");

        nameInput.type = "text";
        nameInput.name = "name";
        nameInput.value = task.name || "";

        field("Nom", nameInput);

        // Description

        const description = node("textarea");

        description.name = "description";
        description.value = task.description || "";

        field("Description", description, "description");

        // Type

        const typeSelect = node("select");

        typeSelect.name = "type";

        [
            "tasks",
            "movies",
            "courses",
            "rdvs",
            "events",
            "projets"
        ].forEach(value => {

            const option = node("option", "", labels[value]);

            option.value = value;

            typeSelect.append(option);
        });

        if (!isRevision && labels[task.type]) {
            typeSelect.value = task.type;
        }

        field("Type", typeSelect, "typeSelect");

        // Heure

        const timeInput = node("input");

        timeInput.type = "time";
        timeInput.name = "scheduled_time";

        timeInput.value = task.scheduled_time
            ? String(task.scheduled_time).slice(0, 5)
            : "";

        field("Heure", timeInput, "timeSelect");

        // Enregistrement

        const submit = node(
            "button",
            "btn btn-updateTask",
            "Enregistrer"
        );

        submit.type = "submit";

        form.append(submit);
        footer.append(form);

        // === ASSEMBLAGE ===

        modalContent.append(header, body, footer);

        el.replaceChildren(modalContent);

        if (isRevision) {
            this.renderSpaceRepetition(task, spaceRep);
        }
    }

    // === FORMATAGE DE LA DATE ===

    formatDate(value) {

        if (!value) return "";

        const date =
            typeof value === "string" &&
            /^\d{4}-\d{2}-\d{2}$/.test(value)
                ? new Date(`${value}T00:00:00`)
                : new Date(value);

        if (Number.isNaN(date.getTime())) {
            return String(value);
        }

        const label = new Intl.DateTimeFormat("fr-FR", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }).format(date);

        return label.charAt(0).toUpperCase() + label.slice(1);
    }

    // === ACTIONS DE RÉPÉTITION ESPACÉE ===

    renderSpaceRepetition(task, container) {

        const el = container || document.querySelector(
            ".modalContent__body__spaceRepetition"
        );

        if (!el) return;

        const rollback = this.dateModel.convertStepRollBack(task.step);

        const nextStep = this.dateModel.convertStep(task.step);

        const dayLabel = Number(nextStep) === 1 ? "jour" : "jours";

        const button = (classes, label, icon) => {

            const element = document.createElement("button");

            element.type = "button";
            element.className = `btn-mini ${classes}`;

            if (icon) {

                const i = document.createElement("i");

                i.className = `fa-solid ${icon}`;
                i.setAttribute("aria-hidden", "true");

                element.append(i);
            }

            element.append(document.createTextNode(label));

            return element;
        };

        el.replaceChildren(

            button(
                "redBg btn-resetCard",
                "Réinitialiser",
                "fa-rotate-left"
            ),

            button(
                "mutatedRed btn-reviewTomorow btn",
                "Demain"
            ),

            button(
                "mutatedBludeBg btn-intervalRollback",
                `Reculer : ${rollback} j`
            ),

            button(
                "btn-nextStep",
                `Valider : ${nextStep} ${dayLabel}`,
                "fa-check"
            )
        );
    }
}
