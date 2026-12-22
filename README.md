# Account Management System - The Jodhpur Mine

A comprehensive account management system built with Payload CMS, designed specifically for managing financial transactions and accounts for The Jodhpur Mine.

## Project Overview

This system provides a robust solution for managing clients, vendors, and financial transactions. It includes features for handling client accounts, vendor accounts, and various types of transactions.

## User Roles

The system supports four distinct user roles with different levels of access:

1. **Admin**
   - Full access to all system features
   - Can manage users and their roles
   - Can view and modify all transactions
   - Can manage expenses
   - Can delete transactions
   - Can update transactions
   - Can create transactions

2. **Manager**
   - Access to client and vendor management
   - Can view and approve transactions
   - Can manage accounts
   - Can delete transactions
   - Can update transactions
   - Can create transactions

3. **Staff**
   - Basic access to transaction management
   - Can create and view transactions
   - Limited to assigned tasks

4. **Guest**
   - Read-only access
   - Can view basic information
   - No modification capabilities

## Project Structure

```
src/
├── collections/              # Payload CMS collections
│   ├── Users.ts            # User management
│   ├── ClientAccounts.ts   # Client account management
│   ├── ClientTransactions.ts # Client transaction handling
│   ├── Vendor.ts           # Vendor management
│   ├── VendorTransactions.ts # Vendor transaction handling
│   └── Expense.ts          # Expense tracking
├── payload-types.ts         # Generated TypeScript types
└── ...                     # Other source files
```

## Key Features

### Client Management
- Client account creation and management
- Transaction tracking
- Account balance monitoring

### Vendor Management
- Vendor registration
- Transaction processing
- Payment tracking

### Transaction Management
- Multiple transaction types
- Detailed transaction history
- Automated account updates

### Expense Tracking
- Expense categorization
- Expense reporting
- Budget management

## Frontend

### Frontend Technologies

- Next.js 15.4.2 for React framework
- React Bootstrap 2.10.10 for UI components
- React Icons 5.5.0 for icons
- Tailwind CSS 3.4.17 for styling
- FontAwesome for icons
- Axios for API calls

### Frontend Structure

```javascript
frontend/
├── src/
│   ├── app/
│   │   ├── (frontend)/
│   │   │   ├── account/          # Cash management pages
│   │   │   │   ├── add/         # Add cash management entry
│   │   │   │   ├── edit/        # Edit cash management entry
│   │   │   │   └── page.jsx     # Cash management list
│   │   │   ├── client/          # Client management
│   │   │   ├── expense/         # Expense management
│   │   │   ├── vendor/          # Vendor management
│   │   │   ├── components/      # Reusable components
│   │   │   │   ├── view.jsx     # Detail view component
│   │   │   │   ├── useAmount.jsx # Expense input component
│   │   │   │   └── EdituseAmount.jsx # Edit expense component
│   │   │   └── page.jsx         # Main dashboard
│   ├── styles/                 # Global styles
│   └── utils/                  # Utility functions
└── public/                    # Static assets
```

### Key Components

1. **Dashboard Components**
   - Role-based card layout
   - Quick navigation to different sections
   - Responsive grid system

2. **Cash Management Components**
   - Add/Edit cash entries
   - Nested expense management
   - Detailed view modals
   - Pagination and search

3. **Expense Management**
   - Main, sub, and additional expenses
   - Date and amount tracking
   - Description fields
   - Delete confirmation

### Frontend Setup

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

### Frontend Features

1. **UI/UX**
   - Modern, responsive design with React Bootstrap
   - Role-based access control
   - Interactive data tables
   - Modal-based detailed views

2. **Data Management**
   - Nested expense tracking
   - Date and amount validation
   - Real-time updates
   - Pagination and search

3. **Security**
   - Client-side role verification
   - Protected routes
   - Form validation
   - Secure state management

### Deployment

#### Next.js Production Build

```bash
# Build the application
npm run build

# Start the production server
npm start
```

#### Docker Deployment

```dockerfile
# Dockerfile
FROM node:18-slim

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

EXPOSE 3000
CMD ["npm", "start"]
```

#### Environment Variables

```env
# Frontend
NEXT_PUBLIC_API_URL=your-api-url
NEXT_PUBLIC_BASE_URL=your-base-url

# Database (if needed)
DATABASE_URL=postgresql://user:password@host:port/database
```

## Frontend Routes

### Authentication Routes

1. **Login** (`/login`)
   - User authentication
   - Role-based redirection
   - Remember me functionality
   - Password recovery

2. **Register** (`/register`)
   - New user registration
   - Role selection
   - Email verification
   - Password requirements validation

### Dashboard Routes

1. **Main Dashboard** (`/dashboard`)
   - Overview statistics
   - Recent transactions
   - Quick actions
   - Notifications
   - Role-specific widgets

### Client Management Routes

1. **Client List** (`/clients`)
   - List all clients
   - Search and filter
   - Export functionality
   - Pagination

2. **Client Details** (`/clients/:id`)
   - Client profile
   - Transaction history
   - Account balance
   - Document management

3. **Add Client** (`/clients/new`)
   - Client registration form
   - Address validation
   - Document upload
   - Contact information

### Vendor Management Routes

1. **Vendor List** (`/vendors`)
   - List all vendors
   - Search functionality
   - Category filtering
   - Status management

2. **Vendor Details** (`/vendors/:id`)
   - Vendor profile
   - Transaction history
   - Payment tracking
   - Contract management

3. **Add Vendor** (`/vendors/new`)
   - Vendor registration
   - Category selection
   - Document upload
   - Contact information

### Transaction Routes

1. **Transaction List** (`/transactions`)
   - All transactions view
   - Type filtering
   - Date range
   - Export to CSV

2. **New Transaction** (`/transactions/new`)
   - Transaction creation
   - Client/Vendor selection
   - Amount validation
   - Category assignment

3. **Transaction Details** (`/transactions/:id`)
   - Transaction details
   - Status updates
   - Document attachments
   - Audit trail

### Expense Management Routes

1. **Expense List** (`/expenses`)
   - Expense overview
   - Category filtering
   - Date range
   - Budget tracking

2. **New Expense** (`/expenses/new`)
   - Expense creation
   - Category selection
   - Document upload
   - Budget validation

3. **Expense Details** (`/expenses/:id`)
   - Expense details
   - Status updates
   - Document management
   - Audit trail

### User Management Routes (Admin Only)

1. **User List** (`/users`)
   - List all users
   - Role management
   - Status control
   - Activity logs

2. **User Details** (`/users/:id`)
   - User profile
   - Role assignment
   - Permission management
   - Activity history

3. **Add User** (`/users/new`)
   - User creation
   - Role assignment
   - Permission setup
   - Access control

### Settings Routes

1. **Profile Settings** (`/settings/profile`)
   - Personal information
   - Password change
   - Notification settings
   - Theme preferences

2. **System Settings** (`/settings/system`)
   - Company information
   - Email settings
   - SMS settings
   - API configurations

### Reports Routes

1. **Transaction Reports** (`/reports/transactions`)
   - Custom transaction reports
   - Date range selection
   - Export options
   - Filter criteria

2. **Expense Reports** (`/reports/expenses`)
   - Expense breakdown
   - Category analysis
   - Budget comparison
   - Export functionality

3. **Client Reports** (`/reports/clients`)
   - Client activity
   - Transaction summary
   - Balance reports
   - Export options

### SMS Management Routes

1. **Send SMS** (`/sms/send`)
   - SMS composition
   - Template selection
   - Bulk SMS
   - Status tracking

2. **SMS Templates** (`/sms/templates`)
   - Template management
   - Category organization
   - Template variables
   - Usage statistics

### Guest Access Routes

1. **Public Dashboard** (`/guest`)
   - Limited overview
   - Public reports
   - Contact information
   - Basic statistics

### Error Routes

1. **404 Page** (`/404`)
   - Not found page
   - Search functionality
   - Quick links
   - Contact support

2. **500 Page** (`/500`)
   - Server error page
   - Error reporting
   - Contact support
   - Home link

### Route Protection

- Role-based route access
- Session validation
- Token-based authentication
- IP logging
- Activity tracking

### Navigation Structure

```
/                             # Main dashboard
/login                        # Authentication
/register                     # User registration
/clients                      # Client management
/vendors                      # Vendor management
/transactions                 # Transaction handling
/expenses                     # Expense management
/users                        # User management (Admin)
/settings                     # System settings
/reports                      # Reporting
/sms                          # SMS management
/guest                        # Guest access
```

## Deployment

### Building for Production

```bash
# Build backend
npm run build

# Build frontend
cd frontend
npm run build
```

### Cloud Deployment

#### DigitalOcean

1. **Create Droplet**
   - Choose Ubuntu 22.04 LTS
   - Select appropriate size based on expected load
   - Enable backups

2. **Setup Environment**
   ```bash
   # Update system
   sudo apt update && sudo apt upgrade -y
   
   # Install Node.js
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt install -y nodejs
   
   # Install PM2 for process management
   sudo npm install -g pm2
   ```

3. **Deploy Application**
   ```bash
   # Clone repository
   git clone https://github.com/your-repo/account-the-jodhpur-mine.git
   cd account-the-jodhpur-mine
   
   # Install dependencies
   npm install
   
   # Copy production environment variables
   cp .env.example .env
   
   # Start application with PM2
   pm2 start npm --name "account-system" -- start
   pm2 startup
   pm2 save
   ```

4. **Setup Nginx**
   ```bash
   # Install Nginx
   sudo apt install nginx
   
   # Create Nginx configuration
   sudo nano /etc/nginx/sites-available/account-system
   ```

   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       
       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

5. **Setup SSL (Optional)**
   ```bash
   # Install Certbot
   sudo apt install certbot python3-certbot-nginx
   
   # Get SSL certificate
   sudo certbot --nginx -d your-domain.com
   ```

#### Heroku Deployment

1. **Install Heroku CLI**
   ```bash
   curl https://cli-assets.heroku.com/install.sh | sh
   ```

2. **Login to Heroku**
   ```bash
   heroku login
   ```

3. **Create Heroku App**
   ```bash
   heroku create your-app-name
   ```

4. **Setup Environment Variables**
   ```bash
   heroku config:set PAYLOAD_SECRET=your-secret-key
   heroku config:set DATABASE_URL=your-database-url
   heroku config:set NODE_ENV=production
   ```

5. **Deploy Application**
   ```bash
   git push heroku main
   ```

### Docker Deployment

1. **Build Docker Image**
   ```bash
   docker build -t account-system .
   ```

2. **Run Docker Container**
   ```bash
   docker run -d -p 3000:3000 \
     -e PAYLOAD_SECRET=your-secret-key \
     -e DATABASE_URL=your-database-url \
     -e NODE_ENV=production \
     --name account-system account-system
   ```

3. **Push to Docker Hub**
   ```bash
   docker tag account-system your-dockerhub-username/account-system
   docker push your-dockerhub-username/account-system
   ```

### Kubernetes Deployment

1. **Create Deployment YAML**
   ```yaml
   apiVersion: apps/v1
   kind: Deployment
   metadata:
     name: account-system
   spec:
     replicas: 2
     selector:
       matchLabels:
         app: account-system
     template:
       metadata:
         labels:
           app: account-system
       spec:
         containers:
         - name: account-system
           image: your-dockerhub-username/account-system:latest
           ports:
           - containerPort: 3000
           env:
           - name: PAYLOAD_SECRET
             value: your-secret-key
           - name: DATABASE_URL
             value: your-database-url
           - name: NODE_ENV
             value: production
   ```

2. **Create Service YAML**
   ```yaml
   apiVersion: v1
   kind: Service
   metadata:
     name: account-system
   spec:
     selector:
       app: account-system
     ports:
     - port: 80
       targetPort: 3000
     type: LoadBalancer
   ```

3. **Deploy to Kubernetes**
   ```bash
   kubectl apply -f deployment.yaml
   kubectl apply -f service.yaml
   ```

### Database Setup

1. **Create Database**
   ```bash
   # For PostgreSQL
   createdb account_system
   ```

2. **Update Environment Variables**
   ```env
   DATABASE_URL=postgresql://user:password@host:port/database
   ```

3. **Run Migrations**
   ```bash
   npm run migrate
   ```

### Monitoring and Logging

1. **Setup Monitoring**
   - Use PM2 for process monitoring
   - Set up logging with ELK stack
   - Implement error tracking with Sentry

2. **Backup Strategy**
   - Daily database backups
   - Configuration backups
   - Regular testing of backup restoration

3. **Performance Monitoring**
   - Response time monitoring
   - Memory usage tracking
   - CPU usage monitoring

### Security Best Practices

1. **Environment Variables**
   - Never commit sensitive data
   - Use encrypted secrets
   - Regularly rotate API keys

2. **Database Security**
   - Use SSL/TLS for database connections
   - Implement proper authentication
   - Regular security audits

3. **Application Security**
   - Regular security updates
   - Input validation
   - Rate limiting
   - CORS configuration

## Setup

### Development Setup

```bash
npm install
npm run dev
```

### Docker Setup

```bash
docker compose up
```

## API Routes

The system exposes the following main routes:

- `/api/users` - User management
- `/api/client-accounts` - Client account operations
- `/api/client-transactions` - Client transaction handling
- `/api/vendors` - Vendor management
- `/api/vendor-transactions` - Vendor transaction processing
- `/api/expenses` - Expense tracking

## Environment Variables

Create a `.env` file with the following variables:

```env
PAYLOAD_SECRET=your-secret-key
DATABASE_URL=your-database-url
NODE_ENV=development
```

## Security

- Role-based access control
- Secure authentication
- Input validation
- Protected routes

## Development

The project uses TypeScript for type safety and Payload CMS for the backend. All changes should be made through the Payload CMS configuration files in the `src` directory.

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request
