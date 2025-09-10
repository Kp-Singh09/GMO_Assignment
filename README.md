# React Data Table Assignment

This project is a solution for the GrowMeOrganic internship assignment. It features a robust and efficient data table built with React, TypeScript, and PrimeReact, demonstrating key principles of modern web development like server-side data handling and persistent state management.

## Key Features

* **Server-Side Pagination:** The data table is fully paginated on the server-side to handle large datasets efficiently. It only fetches the data required for the current page, ensuring low memory usage and fast load times.
* **Persistent Row Selection:** User selections are remembered across all pages. A user can select items on one page, navigate to another, and their original selections will be preserved upon returning.
* **Custom Selection UI:** A custom overlay panel allows for advanced selection operations, such as selecting a specific number of rows globally or clearing all selections at once.
* **Responsive Design:** The layout is fully responsive and works well on different screen sizes.

## Tech Stack

* **Framework:** React 19 with Vite
* **Language:** TypeScript
* **UI Library:** PrimeReact (DataTable, OverlayPanel, etc.)
* **Styling:** PrimeFlex & PrimeIcons

## Getting Started

To run this project locally, follow these steps:

1.  **Clone the repository:**
    ```bash
    git clone YOUR_REPOSITORY_URL
    ```
    *(Remember to replace `YOUR_REPOSITORY_URL` with your actual GitHub repository link.)*

2.  **Navigate to the project directory:**
    ```bash
    cd your-project-directory-name
    ```

3.  **Install the dependencies:**
    ```bash
    npm install
    ```

4.  **Run the development server:**
    ```bash
    npm run dev
    ```
    The application will be available at `http://localhost:5173`.