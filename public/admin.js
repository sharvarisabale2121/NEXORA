const API_URL = "http://localhost:5000/api/contacts";

async function loadContacts() {
  const contactList = document.getElementById("contactList");
  const totalMessages = document.getElementById("totalMessages");

  contactList.innerHTML = "Loading messages...";

  try {
    const response = await fetch(API_URL);
    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error("Unable to fetch messages");
    }

    totalMessages.textContent = data.count;

    if (data.contacts.length === 0) {
      contactList.innerHTML = "<p>No messages received yet.</p>";
      return;
    }

    contactList.innerHTML = "";

    data.contacts.forEach((contact) => {
      const card = document.createElement("div");
      card.className = "contact-card";

      const name = document.createElement("h3");
      name.textContent = contact.name;

      const email = document.createElement("p");
      email.textContent = contact.email;

      const subject = document.createElement("p");
      subject.textContent = "Subject: " + contact.subject;

      const message = document.createElement("p");
      message.textContent = contact.message;

      const date = document.createElement("small");
      date.textContent = new Date(contact.createdAt).toLocaleString();

      const deleteButton = document.createElement("button");
      deleteButton.textContent = "Delete Message";
      deleteButton.className = "delete-btn";

      deleteButton.addEventListener("click", () => {
        deleteContact(contact._id);
      });

      card.append(name, email, subject, message, date, deleteButton);
      contactList.appendChild(card);
    });
  } catch (error) {
    console.error(error);
    contactList.textContent = "Could not load messages.";
  }
}

async function deleteContact(id) {
  const confirmDelete = confirm(
    "Are you sure you want to delete this message?",
  );

  if (!confirmDelete) return;

  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Delete failed");
    }

    alert("Message deleted successfully!");

    loadContacts();
  } catch (error) {
    console.error(error);
    alert("Could not delete message.");
  }
}

document.addEventListener("DOMContentLoaded", loadContacts);
