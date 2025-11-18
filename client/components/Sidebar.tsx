import { ChevronDown, ChevronLeft } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import { useWorkspace, WorkspaceType } from "../context/WorkspaceContext";
import { NavItem } from "./NavItem";


interface WorkspaceConfig {
  id: WorkspaceType;
  name: string;
  description: string;
  color: string;
  logo: React.ReactNode;
}

const workspaceConfigs: WorkspaceConfig[] = [
  {
    id: 'industrial-tools',
    name: 'Industrial tools',
    description: 'Explore, trend, and analyze industrial data',
    color: '#6DAAFF',
    logo: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path fillRule="evenodd" clipRule="evenodd" d="M15.7669 8.85275V7.84417C15.7669 7.35686 15.3719 6.96182 14.8846 6.96182C14.3973 6.96182 14.0022 7.35686 14.0022 7.84417V9.12947C13.4938 9.24627 12.9064 9.3635 12.3186 9.48073V4.9198C12.308 4.43686 11.9087 4.05351 11.4257 4.06266H11.4215C10.9477 4.06424 10.563 4.446 10.5577 4.9198V9.9093C10.5028 9.90744 10.4485 9.92098 10.401 9.94837C9.8611 10.0638 9.35613 10.1793 8.85116 10.2947L8.83331 10.2988V6.44081C8.81878 5.97558 8.43743 5.60595 7.97197 5.60595C7.5065 5.60595 7.12516 5.97558 7.11062 6.44081V10.6866C6.94585 10.7176 6.78637 10.7484 6.63085 10.7785C6.19512 10.8628 5.79047 10.9411 5.38793 10.9984V9.0114C5.36757 8.55048 4.98796 8.18727 4.52659 8.18727C4.06522 8.18727 3.68561 8.55048 3.66525 9.0114V11.2324C1.70726 11.4664 0.572388 11.3887 0.453901 11.0366C0.212235 10.5195 1.59013 9.8197 2.26534 9.47677C2.35437 9.43156 2.43118 9.39255 2.49046 9.36098V9.32232H2.45138C1.94256 9.51686 -0.250721 10.4148 0.0236484 11.1921C0.297178 12.0501 3.66525 12.2845 10.6757 10.569C16.5484 9.12695 19.2505 8.85258 19.5249 9.39879C19.7207 9.86602 18.2711 10.7627 16.8619 11.3862C16.8317 11.4169 16.8173 11.4598 16.8228 11.5026L16.8234 11.5032C16.8623 11.5421 16.9007 11.5805 16.9405 11.5417C17.4489 11.3459 20.1123 10.2173 19.9942 9.28157C19.8775 8.65859 18.4679 8.46358 15.7669 8.85275ZM3.67365 13.611V12.958C4.24526 12.9253 4.81462 12.8609 5.37911 12.7652V13.611C5.36882 14.0746 4.99007 14.445 4.52638 14.445C4.06269 14.445 3.68394 14.0746 3.67365 13.611ZM7.11609 12.4757V14.8513C7.11198 15.3188 7.48497 15.7025 7.9524 15.7116C8.41982 15.7207 8.80746 15.3518 8.82155 14.8845V12.1248C8.26052 12.2755 7.69103 12.3927 7.11609 12.4757ZM13.9092 11.0108V11.0118L13.9075 11.0121L13.9092 11.0108ZM13.9092 11.0118C14.5774 10.8954 15.1667 10.7793 15.6772 10.6638V12.0192C15.6695 12.4909 15.2856 12.8696 14.8138 12.8709H14.8088C14.5765 12.8773 14.3512 12.7912 14.1825 12.6315C14.0138 12.4717 13.9154 12.2515 13.9092 12.0192V11.0118ZM10.5844 11.7873H10.4667V13.4566C10.4874 13.9301 10.8773 14.3033 11.3512 14.3033C11.8251 14.3033 12.215 13.9301 12.2356 13.4566V11.3978C12.1145 11.4255 11.9912 11.4531 11.8657 11.4813C11.4618 11.5718 11.0347 11.6675 10.5844 11.7864V11.7873Z" fill="#14151B"/>
        </svg>
    )
  },
  {
    id: 'data-management',
    name: 'Data management',
    description: 'Model, integrate, and transform industrial data',
    color: '#39BBB8',
    logo: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path fillRule="evenodd" clipRule="evenodd" d="M15.7669 8.85275V7.84417C15.7669 7.35686 15.3719 6.96182 14.8846 6.96182C14.3973 6.96182 14.0022 7.35686 14.0022 7.84417V9.12947C13.4938 9.24627 12.9064 9.3635 12.3186 9.48073V4.9198C12.308 4.43686 11.9087 4.05351 11.4257 4.06266H11.4215C10.9477 4.06424 10.563 4.446 10.5577 4.9198V9.9093C10.5028 9.90744 10.4485 9.92098 10.401 9.94837C9.8611 10.0638 9.35613 10.1793 8.85116 10.2947L8.83331 10.2988V6.44081C8.81878 5.97558 8.43743 5.60595 7.97197 5.60595C7.5065 5.60595 7.12516 5.97558 7.11062 6.44081V10.6866C6.94585 10.7176 6.78637 10.7484 6.63085 10.7785C6.19512 10.8628 5.79047 10.9411 5.38793 10.9984V9.0114C5.36757 8.55048 4.98796 8.18727 4.52659 8.18727C4.06522 8.18727 3.68561 8.55048 3.66525 9.0114V11.2324C1.70726 11.4664 0.572388 11.3887 0.453901 11.0366C0.212235 10.5195 1.59013 9.8197 2.26534 9.47677C2.35437 9.43156 2.43118 9.39255 2.49046 9.36098V9.32232H2.45138C1.94256 9.51686 -0.250721 10.4148 0.0236484 11.1921C0.297178 12.0501 3.66525 12.2845 10.6757 10.569C16.5484 9.12695 19.2505 8.85258 19.5249 9.39879C19.7207 9.86602 18.2711 10.7627 16.8619 11.3862C16.8317 11.4169 16.8173 11.4598 16.8228 11.5026L16.8234 11.5032C16.8623 11.5421 16.9007 11.5805 16.9405 11.5417C17.4489 11.3459 20.1123 10.2173 19.9942 9.28157C19.8775 8.65859 18.4679 8.46358 15.7669 8.85275ZM3.67365 13.611V12.958C4.24526 12.9253 4.81462 12.8609 5.37911 12.7652V13.611C5.36882 14.0746 4.99007 14.445 4.52638 14.445C4.06269 14.445 3.68394 14.0746 3.67365 13.611ZM7.11609 12.4757V14.8513C7.11198 15.3188 7.48497 15.7025 7.9524 15.7116C8.41982 15.7207 8.80746 15.3518 8.82155 14.8845V12.1248C8.26052 12.2755 7.69103 12.3927 7.11609 12.4757ZM13.9092 11.0108V11.0118L13.9075 11.0121L13.9092 11.0108ZM13.9092 11.0118C14.5774 10.8954 15.1667 10.7793 15.6772 10.6638V12.0192C15.6695 12.4909 15.2856 12.8696 14.8138 12.8709H14.8088C14.5765 12.8773 14.3512 12.7912 14.1825 12.6315C14.0138 12.4717 13.9154 12.2515 13.9092 12.0192V11.0118ZM10.5844 11.7873H10.4667V13.4566C10.4874 13.9301 10.8773 14.3033 11.3512 14.3033C11.8251 14.3033 12.215 13.9301 12.2356 13.4566V11.3978C12.1145 11.4255 11.9912 11.4531 11.8657 11.4813C11.4618 11.5718 11.0347 11.6675 10.5844 11.7864V11.7873Z" fill="#14151B"/>
        </svg>
    )
  },
  {
    id: 'atlas-ai',
    name: 'Atlas AI',
    description: 'Explore Atlas AI capabilities',
    color: '#A855F7',
    logo: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path fillRule="evenodd" clipRule="evenodd" d="M15.7669 8.85275V7.84417C15.7669 7.35686 15.3719 6.96182 14.8846 6.96182C14.3973 6.96182 14.0022 7.35686 14.0022 7.84417V9.12947C13.4938 9.24627 12.9064 9.3635 12.3186 9.48073V4.9198C12.308 4.43686 11.9087 4.05351 11.4257 4.06266H11.4215C10.9477 4.06424 10.563 4.446 10.5577 4.9198V9.9093C10.5028 9.90744 10.4485 9.92098 10.401 9.94837C9.8611 10.0638 9.35613 10.1793 8.85116 10.2947L8.83331 10.2988V6.44081C8.81878 5.97558 8.43743 5.60595 7.97197 5.60595C7.5065 5.60595 7.12516 5.97558 7.11062 6.44081V10.6866C6.94585 10.7176 6.78637 10.7484 6.63085 10.7785C6.19512 10.8628 5.79047 10.9411 5.38793 10.9984V9.0114C5.36757 8.55048 4.98796 8.18727 4.52659 8.18727C4.06522 8.18727 3.68561 8.55048 3.66525 9.0114V11.2324C1.70726 11.4664 0.572388 11.3887 0.453901 11.0366C0.212235 10.5195 1.59013 9.8197 2.26534 9.47677C2.35437 9.43156 2.43118 9.39255 2.49046 9.36098V9.32232H2.45138C1.94256 9.51686 -0.250721 10.4148 0.0236484 11.1921C0.297178 12.0501 3.66525 12.2845 10.6757 10.569C16.5484 9.12695 19.2505 8.85258 19.5249 9.39879C19.7207 9.86602 18.2711 10.7627 16.8619 11.3862C16.8317 11.4169 16.8173 11.4598 16.8228 11.5026L16.8234 11.5032C16.8623 11.5421 16.9007 11.5805 16.9405 11.5417C17.4489 11.3459 20.1123 10.2173 19.9942 9.28157C19.8775 8.65859 18.4679 8.46358 15.7669 8.85275ZM3.67365 13.611V12.958C4.24526 12.9253 4.81462 12.8609 5.37911 12.7652V13.611C5.36882 14.0746 4.99007 14.445 4.52638 14.445C4.06269 14.445 3.68394 14.0746 3.67365 13.611ZM7.11609 12.4757V14.8513C7.11198 15.3188 7.48497 15.7025 7.9524 15.7116C8.41982 15.7207 8.80746 15.3518 8.82155 14.8845V12.1248C8.26052 12.2755 7.69103 12.3927 7.11609 12.4757ZM13.9092 11.0108V11.0118L13.9075 11.0121L13.9092 11.0108ZM13.9092 11.0118C14.5774 10.8954 15.1667 10.7793 15.6772 10.6638V12.0192C15.6695 12.4909 15.2856 12.8696 14.8138 12.8709H14.8088C14.5765 12.8773 14.3512 12.7912 14.1825 12.6315C14.0138 12.4717 13.9154 12.2515 13.9092 12.0192V11.0118ZM10.5844 11.7873H10.4667V13.4566C10.4874 13.9301 10.8773 14.3033 11.3512 14.3033C11.8251 14.3033 12.215 13.9301 12.2356 13.4566V11.3978C12.1145 11.4255 11.9912 11.4531 11.8657 11.4813C11.4618 11.5718 11.0347 11.6675 10.5844 11.7864V11.7873Z" fill="#14151B"/>
        </svg>
    )
  },
  {
    id: 'data-management',
    name: 'Data management',
    description: 'Model, integrate, and transform industrial data',
    color: '#39BBB8',
    logo: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path fillRule="evenodd" clipRule="evenodd" d="M15.7669 8.85275V7.84417C15.7669 7.35686 15.3719 6.96182 14.8846 6.96182C14.3973 6.96182 14.0022 7.35686 14.0022 7.84417V9.12947C13.4938 9.24627 12.9064 9.3635 12.3186 9.48073V4.9198C12.308 4.43686 11.9087 4.05351 11.4257 4.06266H11.4215C10.9477 4.06424 10.563 4.446 10.5577 4.9198V9.9093C10.5028 9.90744 10.4485 9.92098 10.401 9.94837C9.8611 10.0638 9.35613 10.1793 8.85116 10.2947L8.83331 10.2988V6.44081C8.81878 5.97558 8.43743 5.60595 7.97197 5.60595C7.5065 5.60595 7.12516 5.97558 7.11062 6.44081V10.6866C6.94585 10.7176 6.78637 10.7484 6.63085 10.7785C6.19512 10.8628 5.79047 10.9411 5.38793 10.9984V9.0114C5.36757 8.55048 4.98796 8.18727 4.52659 8.18727C4.06522 8.18727 3.68561 8.55048 3.66525 9.0114V11.2324C1.70726 11.4664 0.572388 11.3887 0.453901 11.0366C0.212235 10.5195 1.59013 9.8197 2.26534 9.47677C2.35437 9.43156 2.43118 9.39255 2.49046 9.36098V9.32232H2.45138C1.94256 9.51686 -0.250721 10.4148 0.0236484 11.1921C0.297178 12.0501 3.66525 12.2845 10.6757 10.569C16.5484 9.12695 19.2505 8.85258 19.5249 9.39879C19.7207 9.86602 18.2711 10.7627 16.8619 11.3862C16.8317 11.4169 16.8173 11.4598 16.8228 11.5026L16.8234 11.5032C16.8623 11.5421 16.9007 11.5805 16.9405 11.5417C17.4489 11.3459 20.1123 10.2173 19.9942 9.28157C19.8775 8.65859 18.4679 8.46358 15.7669 8.85275ZM3.67365 13.611V12.958C4.24526 12.9253 4.81462 12.8609 5.37911 12.7652V13.611C5.36882 14.0746 4.99007 14.445 4.52638 14.445C4.06269 14.445 3.68394 14.0746 3.67365 13.611ZM7.11609 12.4757V14.8513C7.11198 15.3188 7.48497 15.7025 7.9524 15.7116C8.41982 15.7207 8.80746 15.3518 8.82155 14.8845V12.1248C8.26052 12.2755 7.69103 12.3927 7.11609 12.4757ZM13.9092 11.0108V11.0118L13.9075 11.0121L13.9092 11.0108ZM13.9092 11.0118C14.5774 10.8954 15.1667 10.7793 15.6772 10.6638V12.0192C15.6695 12.4909 15.2856 12.8696 14.8138 12.8709H14.8088C14.5765 12.8773 14.3512 12.7912 14.1825 12.6315C14.0138 12.4717 13.9154 12.2515 13.9092 12.0192V11.0118ZM10.5844 11.7873H10.4667V13.4566C10.4874 13.9301 10.8773 14.3033 11.3512 14.3033C11.8251 14.3033 12.215 13.9301 12.2356 13.4566V11.3978C12.1145 11.4255 11.9912 11.4531 11.8657 11.4813C11.4618 11.5718 11.0347 11.6675 10.5844 11.7864V11.7873Z" fill="#14151B"/>
        </svg>
    )
  },
  {
    id: 'atlas-ai',
    name: 'Atlas AI',
    description: 'Explore Atlas AI capabilities',
    color: '#A855F7',
    logo: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path fillRule="evenodd" clipRule="evenodd" d="M15.7669 8.85275V7.84417C15.7669 7.35686 15.3719 6.96182 14.8846 6.96182C14.3973 6.96182 14.0022 7.35686 14.0022 7.84417V9.12947C13.4938 9.24627 12.9064 9.3635 12.3186 9.48073V4.9198C12.308 4.43686 11.9087 4.05351 11.4257 4.06266H11.4215C10.9477 4.06424 10.563 4.446 10.5577 4.9198V9.9093C10.5028 9.90744 10.4485 9.92098 10.401 9.94837C9.8611 10.0638 9.35613 10.1793 8.85116 10.2947L8.83331 10.2988V6.44081C8.81878 5.97558 8.43743 5.60595 7.97197 5.60595C7.5065 5.60595 7.12516 5.97558 7.11062 6.44081V10.6866C6.94585 10.7176 6.78637 10.7484 6.63085 10.7785C6.19512 10.8628 5.79047 10.9411 5.38793 10.9984V9.0114C5.36757 8.55048 4.98796 8.18727 4.52659 8.18727C4.06522 8.18727 3.68561 8.55048 3.66525 9.0114V11.2324C1.70726 11.4664 0.572388 11.3887 0.453901 11.0366C0.212235 10.5195 1.59013 9.8197 2.26534 9.47677C2.35437 9.43156 2.43118 9.39255 2.49046 9.36098V9.32232H2.45138C1.94256 9.51686 -0.250721 10.4148 0.0236484 11.1921C0.297178 12.0501 3.66525 12.2845 10.6757 10.569C16.5484 9.12695 19.2505 8.85258 19.5249 9.39879C19.7207 9.86602 18.2711 10.7627 16.8619 11.3862C16.8317 11.4169 16.8173 11.4598 16.8228 11.5026L16.8234 11.5032C16.8623 11.5421 16.9007 11.5805 16.9405 11.5417C17.4489 11.3459 20.1123 10.2173 19.9942 9.28157C19.8775 8.65859 18.4679 8.46358 15.7669 8.85275ZM3.67365 13.611V12.958C4.24526 12.9253 4.81462 12.8609 5.37911 12.7652V13.611C5.36882 14.0746 4.99007 14.445 4.52638 14.445C4.06269 14.445 3.68394 14.0746 3.67365 13.611ZM7.11609 12.4757V14.8513C7.11198 15.3188 7.48497 15.7025 7.9524 15.7116C8.41982 15.7207 8.80746 15.3518 8.82155 14.8845V12.1248C8.26052 12.2755 7.69103 12.3927 7.11609 12.4757ZM13.9092 11.0108V11.0118L13.9075 11.0121L13.9092 11.0108ZM13.9092 11.0118C14.5774 10.8954 15.1667 10.7793 15.6772 10.6638V12.0192C15.6695 12.4909 15.2856 12.8696 14.8138 12.8709H14.8088C14.5765 12.8773 14.3512 12.7912 14.1825 12.6315C14.0138 12.4717 13.9154 12.2515 13.9092 12.0192V11.0118ZM10.5844 11.7873H10.4667V13.4566C10.4874 13.9301 10.8773 14.3033 11.3512 14.3033C11.8251 14.3033 12.215 13.9301 12.2356 13.4566V11.3978C12.1145 11.4255 11.9912 11.4531 11.8657 11.4813C11.4618 11.5718 11.0347 11.6675 10.5844 11.7864V11.7873Z" fill="#14151B"/>
        </svg>
    )
  },
  {
    id: 'admin',
    name: 'Admin',
    description: 'Manage access to CDF',
    color: '#FB923C',
    logo: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path fillRule="evenodd" clipRule="evenodd" d="M15.7669 8.85275V7.84417C15.7669 7.35686 15.3719 6.96182 14.8846 6.96182C14.3973 6.96182 14.0022 7.35686 14.0022 7.84417V9.12947C13.4938 9.24627 12.9064 9.3635 12.3186 9.48073V4.9198C12.308 4.43686 11.9087 4.05351 11.4257 4.06266H11.4215C10.9477 4.06424 10.563 4.446 10.5577 4.9198V9.9093C10.5028 9.90744 10.4485 9.92098 10.401 9.94837C9.8611 10.0638 9.35613 10.1793 8.85116 10.2947L8.83331 10.2988V6.44081C8.81878 5.97558 8.43743 5.60595 7.97197 5.60595C7.5065 5.60595 7.12516 5.97558 7.11062 6.44081V10.6866C6.94585 10.7176 6.78637 10.7484 6.63085 10.7785C6.19512 10.8628 5.79047 10.9411 5.38793 10.9984V9.0114C5.36757 8.55048 4.98796 8.18727 4.52659 8.18727C4.06522 8.18727 3.68561 8.55048 3.66525 9.0114V11.2324C1.70726 11.4664 0.572388 11.3887 0.453901 11.0366C0.212235 10.5195 1.59013 9.8197 2.26534 9.47677C2.35437 9.43156 2.43118 9.39255 2.49046 9.36098V9.32232H2.45138C1.94256 9.51686 -0.250721 10.4148 0.0236484 11.1921C0.297178 12.0501 3.66525 12.2845 10.6757 10.569C16.5484 9.12695 19.2505 8.85258 19.5249 9.39879C19.7207 9.86602 18.2711 10.7627 16.8619 11.3862C16.8317 11.4169 16.8173 11.4598 16.8228 11.5026L16.8234 11.5032C16.8623 11.5421 16.9007 11.5805 16.9405 11.5417C17.4489 11.3459 20.1123 10.2173 19.9942 9.28157C19.8775 8.65859 18.4679 8.46358 15.7669 8.85275ZM3.67365 13.611V12.958C4.24526 12.9253 4.81462 12.8609 5.37911 12.7652V13.611C5.36882 14.0746 4.99007 14.445 4.52638 14.445C4.06269 14.445 3.68394 14.0746 3.67365 13.611ZM7.11609 12.4757V14.8513C7.11198 15.3188 7.48497 15.7025 7.9524 15.7116C8.41982 15.7207 8.80746 15.3518 8.82155 14.8845V12.1248C8.26052 12.2755 7.69103 12.3927 7.11609 12.4757ZM13.9092 11.0108V11.0118L13.9075 11.0121L13.9092 11.0108ZM13.9092 11.0118C14.5774 10.8954 15.1667 10.7793 15.6772 10.6638V12.0192C15.6695 12.4909 15.2856 12.8696 14.8138 12.8709H14.8088C14.5765 12.8773 14.3512 12.7912 14.1825 12.6315C14.0138 12.4717 13.9154 12.2515 13.9092 12.0192V11.0118ZM10.5844 11.7873H10.4667V13.4566C10.4874 13.9301 10.8773 14.3033 11.3512 14.3033C11.8251 14.3033 12.215 13.9301 12.2356 13.4566V11.3978C12.1145 11.4255 11.9912 11.4531 11.8657 11.4813C11.4618 11.5718 11.0347 11.6675 10.5844 11.7864V11.7873Z" fill="#14151B"/>
        </svg>
    )
  }
];

export function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { currentWorkspace, setCurrentWorkspace, industrialToolsPage, setIndustrialToolsPage, dataManagementPage, setDataManagementPage } = useWorkspace();
  const [showWorkspaceSwitcher, setShowWorkspaceSwitcher] = useState(false);
  const workspaceSwitcherRef = useRef<HTMLDivElement>(null);
  const switcherBtnRef = useRef<HTMLButtonElement>(null);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });
  const workspaceList = Array.from(new Map(workspaceConfigs.map(w => [w.id, w])).values());
  const [expandedSections, setExpandedSections] = useState({
    integrate: true,
    contextualize: true,
    buildSolutions: true,
    configure: true,
    maintenance: true
  });

  const toggleSection = (section: keyof typeof expandedSections) => {
    if (!isCollapsed) {
      setExpandedSections(prev => ({
        ...prev,
        [section]: !prev[section]
      }));
    }
  };

  const currentWorkspaceConfig = workspaceList.find(w => w.id === currentWorkspace) || workspaceList[0];

  // Close workspace switcher when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (workspaceSwitcherRef.current && !workspaceSwitcherRef.current.contains(event.target as Node)) {
        setShowWorkspaceSwitcher(false);
      }
    };

    if (showWorkspaceSwitcher) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showWorkspaceSwitcher]);

  const computeMenuPos = () => {
    if (switcherBtnRef.current) {
      const r = switcherBtnRef.current.getBoundingClientRect();
      setMenuPos({ top: Math.round(r.top + window.scrollY), left: Math.round(r.right + 8 + window.scrollX) });
    }
  };

  useEffect(() => {
    if (!showWorkspaceSwitcher) return;
    const onReposition = () => computeMenuPos();
    onReposition();
    window.addEventListener('resize', onReposition);
    window.addEventListener('scroll', onReposition, true);
    return () => {
      window.removeEventListener('resize', onReposition);
      window.removeEventListener('scroll', onReposition, true);
    };
  }, [showWorkspaceSwitcher]);

  const renderWorkspaceContent = () => {
    if (currentWorkspace === 'industrial-tools') {
      return (
        <>
          {/* Home */}
          <NavItem
            icon={
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9.09831 2.49239C8.49887 1.94004 7.50135 1.94004 6.90191 2.49239L1.91323 7.2788C1.42184 7.75026 1.14404 8.40178 1.14404 9.08276V13.3276C1.14404 14.4322 2.03947 15.3276 3.14404 15.3276H12.8562C13.9607 15.3276 14.8562 14.4322 14.8562 13.3276V9.08276C14.8562 8.40178 14.5784 7.75026 14.087 7.2788L9.09831 2.49239Z" fill="currentColor"/>
                <path opacity="0.8" d="M9.17473 1.1375C8.53356 0.508855 7.4666 0.508855 6.82543 1.1375L1.06698 6.78344C0.81099 7.03443 0.666748 7.37786 0.666748 7.73636V7.73636C0.666748 8.67965 1.8005 9.15948 2.47765 8.50277L8.00008 3.14704L13.5225 8.50277C14.1997 9.15948 15.3334 8.67965 15.3334 7.73636V7.73636C15.3334 7.37786 15.1892 7.03443 14.9332 6.78344L9.17473 1.1375Z" fill="currentColor"/>
                <path opacity="0.8" d="M5.7146 11.582C5.7146 10.4775 6.61003 9.58203 7.7146 9.58203H8.28531C9.38988 9.58203 10.2853 10.4775 10.2853 11.582V15.3278H5.7146V11.582Z" fill="currentColor"/>
              </svg>
            }
            label="Home"
            isCollapsed={isCollapsed}
            accentColor={currentWorkspaceConfig.color}
            isSelected={industrialToolsPage === 'search'}
            onClick={() => {
              setIndustrialToolsPage('search');
              navigate('/');
            }}
          />

          {/* Create */}
          <NavItem
            icon={
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M8 1C8.55228 1 9 1.44772 9 2V7H14C14.5523 7 15 7.44772 15 8C15 8.55228 14.5523 9 14 9H9V14C9 14.5523 8.55228 15 8 15C7.44772 15 7 14.5523 7 14V9H2C1.44772 9 1 8.55228 1 8C1 7.44772 1.44772 7 2 7H7V2C7 1.44772 7.44772 1 8 1Z" fill="currentColor"/>
              </svg>
            }
            label="Create"
            isCollapsed={isCollapsed}
            accentColor={currentWorkspaceConfig.color}
            isSelected={industrialToolsPage === 'create'}
            onClick={() => {
              setIndustrialToolsPage('create');
              navigate('/');
            }}
          />

          {/* Canvas */}
          <NavItem
            icon={
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M10.4737 15.1165C9.99364 15.4015 9.3972 15.405 8.91377 15.1259L2.45454 11.3967C1.97112 11.1176 1.67601 10.5993 1.68273 10.0411L1.72298 6.69935C1.73719 5.51923 3.01655 4.79082 4.03864 5.38093L13.3315 10.7462C14.3536 11.3363 14.3625 12.8085 13.3476 13.4108L10.4737 15.1165Z" fill="currentColor"/>
                <path opacity="0.8" d="M1.68273 5.9577C1.67601 5.39952 1.97112 4.8812 2.45454 4.60209L8.91377 0.872853C9.3972 0.593746 9.99364 0.597338 10.4737 0.882246L13.3476 2.58797C14.3625 3.19034 14.3536 4.6625 13.3315 5.25261L4.03864 10.6179C3.01655 11.208 1.73719 10.4796 1.72297 9.29944L1.68273 5.9577Z" fill="currentColor"/>
              </svg>
            }
            label="Canvas"
            isCollapsed={isCollapsed}
            accentColor={currentWorkspaceConfig.color}
            isSelected={industrialToolsPage === 'canvas-list' || industrialToolsPage === 'canvas-detail'}
            onClick={() => {
              setIndustrialToolsPage('canvas-list');
              navigate('/');
            }}
          />

          {/* Charts */}
          <NavItem
            icon={
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <g clipPath="url(#clip0_charts)">
                  <path opacity="0.8" fillRule="evenodd" clipRule="evenodd" d="M4.96019 9.33319C5.2533 9.33319 5.51202 9.14174 5.59772 8.86144L7.75549 1.80371C7.88064 1.39438 7.59311 0.974845 7.1662 0.943872L3.87217 0.704888C3.56263 0.682431 3.27854 0.876537 3.18695 1.17307L0.933225 8.46979C0.800767 8.89863 1.12136 9.33319 1.5702 9.33319H4.96019Z" fill="currentColor"/>
                  <path fillRule="evenodd" clipRule="evenodd" d="M11.912 14.4876C12.03 14.9124 11.7105 15.3327 11.2696 15.3327H7.90619C7.60672 15.3327 7.344 15.133 7.26385 14.8445L3.55987 1.51112C3.44186 1.08632 3.76132 0.666016 4.20221 0.666016H7.56557C7.86503 0.666016 8.12775 0.865698 8.20791 1.15424L11.912 14.4876Z" fill="currentColor"/>
                  <path opacity="0.8" fillRule="evenodd" clipRule="evenodd" d="M7.57854 14.2404C7.21649 14.6745 7.52522 15.334 8.09055 15.334H11.5976C11.8864 15.334 12.1424 15.1481 12.2316 14.8735L15.2576 5.56668C15.2949 5.45183 15.2093 5.33398 15.0886 5.33398C15.0358 5.33398 14.9858 5.3574 14.9521 5.39789L7.57854 14.2404Z" fill="currentColor"/>
                </g>
                <defs>
                  <clipPath id="clip0_charts">
                    <rect width="16" height="16" fill="white"/>
                  </clipPath>
                </defs>
              </svg>
            }
            label="Charts"
            isCollapsed={isCollapsed}
            accentColor={currentWorkspaceConfig.color}
            isSelected={industrialToolsPage === 'charts-list' || industrialToolsPage === 'chart-detail'}
            onClick={() => {
              setIndustrialToolsPage('charts-list');
              navigate('/');
            }}
          />

          {/* New view */}
          <NavItem
            icon={
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M2 3.5C2 2.67157 2.67157 2 3.5 2H12.5C13.3284 2 14 2.67157 14 3.5V12.5C14 13.3284 13.3284 14 12.5 14H3.5C2.67157 14 2 13.3284 2 12.5V3.5Z" fill="currentColor"/>
                <path opacity="0.8" d="M3.5 1C2.11929 1 1 2.11929 1 3.5V12.5C1 13.8807 2.11929 15 3.5 15H12.5C13.8807 15 15 13.8807 15 12.5V3.5C15 2.11929 13.8807 1 12.5 1H3.5ZM4.5 4.5H11.5V11.5H4.5V4.5Z" fill="currentColor"/>
                <path d="M5.5 6H10.5V7H5.5V6ZM5.5 8H10.5V9H5.5V8ZM5.5 10H8.5V11H5.5V10Z" fill="currentColor"/>
              </svg>
            }
            label="New view"
            isCollapsed={isCollapsed}
            accentColor={currentWorkspaceConfig.color}
            isSelected={industrialToolsPage === 'new-view'}
            onClick={() => {
              setIndustrialToolsPage('new-view');
              navigate('/');
            }}
          />

          {/* Custom apps */}
          <div className={`flex items-center h-9 ${isCollapsed ? 'px-4 justify-center' : 'px-5'} hover:bg-white/6 rounded transition-colors`}>
            <div className={`flex items-center ${isCollapsed ? '' : 'gap-3'} w-full`}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M2.66675 3.95781C2.66675 3.29507 3.20401 2.75781 3.86675 2.75781H12.1334C12.7962 2.75781 13.3334 3.29507 13.3334 3.95781V12.2245C13.3334 12.8872 12.7962 13.4245 12.1334 13.4245H3.86675C3.20401 13.4245 2.66675 12.8872 2.66675 12.2245V3.95781Z" fill="#6F6F73"/>
                <g opacity="0.8">
                  <path d="M1.24194 10.0022C1.24194 9.33944 1.7792 8.80219 2.44194 8.80219H6.04194C6.70468 8.80219 7.24194 9.33944 7.24194 10.0022V13.6022C7.24194 14.2649 6.70469 14.8022 6.04194 14.8022H2.44194C1.7792 14.8022 1.24194 14.2649 1.24194 13.6022V10.0022Z" fill="#C6C6C6"/>
                  <path d="M1.24194 2.58086C1.24194 1.91812 1.7792 1.38086 2.44194 1.38086H6.04194C6.70468 1.38086 7.24194 1.91812 7.24194 2.58086V6.18086C7.24194 6.8436 6.70469 7.38086 6.04194 7.38086H2.44194C1.7792 7.38086 1.24194 6.8436 1.24194 6.18086V2.58086Z" fill="#C6C6C6"/>
                  <path d="M8.99997 10.0022C8.99997 9.33944 9.53723 8.80219 10.2 8.80219H13.8C14.4627 8.80219 15 9.33944 15 10.0022V13.6022C15 14.2649 14.4627 14.8022 13.8 14.8022H10.2C9.53723 14.8022 8.99997 14.2649 8.99997 13.6022V10.0022Z" fill="#C6C6C6"/>
                  <path d="M8.99997 2.58086C8.99997 1.91812 9.53723 1.38086 10.2 1.38086H13.8C14.4627 1.38086 15 1.91812 15 2.58086V6.18086C15 6.8436 14.4627 7.38086 13.8 7.38086H10.2C9.53723 7.38086 8.99997 6.8436 8.99997 6.18086V2.58086Z" fill="#C6C6C6"/>
                </g>
              </svg>
              {!isCollapsed && (
                <>
                  <span className="text-sm text-white/80 truncate">Custom apps</span>
                  <span className="ml-auto px-1.5 py-1 text-xs bg-[#24252D] text-[#CEE1FE] rounded-full font-semibold">BETA</span>
                </>
              )}
            </div>
          </div>

          {/* Maintenance Section */}
          <div className="py-2 mt-4">
            {isCollapsed ? (
              <div className="flex items-center h-7 px-4 justify-center">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M2.23999 3.25325C2.23999 2.51688 2.83694 1.91992 3.57332 1.91992H12.4267C13.163 1.91992 13.76 2.51688 13.76 3.25326V13.3866C13.76 14.123 13.163 14.7199 12.4267 14.7199H3.57332C2.83694 14.7199 2.23999 14.123 2.23999 13.3866V3.25325Z" fill="#6F6F73"/>
                </svg>
              </div>
            ) : (
              <button
                onClick={() => toggleSection('maintenance')}
                className="flex items-center justify-between w-full h-7 px-4 hover:bg-white/6 rounded transition-colors"
              >
                <span className="text-sm text-white/80 truncate">Maintenance</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${expandedSections.maintenance ? '' : '-rotate-90'}`} />
              </button>
            )}

            {!isCollapsed && expandedSections.maintenance && (
              <div className="space-y-1">
                {/* Activities backlog */}
                <div className="flex items-center h-9 px-5 hover:bg-white/6 rounded transition-colors">
                  <div className="flex items-center gap-3 w-full">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M2.23999 3.25325C2.23999 2.51688 2.83694 1.91992 3.57332 1.91992H12.4267C13.163 1.91992 13.76 2.51688 13.76 3.25326V13.3866C13.76 14.123 13.163 14.7199 12.4267 14.7199H3.57332C2.83694 14.7199 2.23999 14.123 2.23999 13.3866V3.25325Z" fill="#6F6F73"/>
                      <g opacity="0.8">
                        <path d="M4.69214 5.24472C4.69214 4.92511 4.99062 4.66602 5.35881 4.66602H11.9313C12.2995 4.66602 12.598 4.92511 12.598 5.24472V7.42064C12.598 7.74025 12.2995 7.99935 11.9313 7.99935H5.3588C4.99061 7.99935 4.69214 7.74025 4.69214 7.42065V5.24472Z" fill="#C6C6C6"/>
                        <path d="M4.69214 10.2541C4.69214 9.93446 4.99062 9.67536 5.35881 9.67536H11.9313C12.2995 9.67536 12.598 9.93445 12.598 10.2541V12.43C12.598 12.7496 12.2995 13.0087 11.9313 13.0087H5.3588C4.99061 13.0087 4.69214 12.7496 4.69214 12.43V10.2541Z" fill="#C6C6C6"/>
                      </g>
                    </svg>
                    <span className="text-sm text-white/80 truncate">Activities backlog</span>
                  </div>
                </div>

                {/* Plans */}
                <div className="flex items-center h-9 px-5 hover:bg-white/6 rounded transition-colors">
                  <div className="flex items-center gap-3 w-full">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M4.97958 8.12571L8.03586 5.06942L4.96834 2.0019C4.70799 1.74155 4.28588 1.74155 4.02553 2.0019L1.91206 4.11538C1.65171 4.37573 1.65171 4.79784 1.91206 5.05819L4.97958 8.12571Z" fill="#6F6F73"/>
                      <path d="M10.9144 7.99345L7.85816 11.0497L10.9092 14.1008C11.1696 14.3611 11.5917 14.3611 11.852 14.1008L13.9655 11.9873C14.2258 11.727 14.2258 11.3048 13.9655 11.0445L10.9144 7.99345Z" fill="#6F6F73"/>
                    </svg>
                    <span className="text-sm text-white/80 truncate">Plans</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Field operations Section */}
          <div className="py-2">
            {!isCollapsed && (
              <button className="flex items-center justify-between w-full h-7 px-4 hover:bg-white/6 rounded transition-colors">
                <span className="text-sm text-white/80 truncate">Field operations</span>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M6.43451 4.43549C6.74693 4.12307 7.25295 4.12307 7.56537 4.43549L10.5654 7.43549C10.8778 7.74791 10.8778 8.25393 10.5654 8.56635L7.56537 11.5663C7.25295 11.8788 6.74693 11.8788 6.43451 11.5663C6.12209 11.2539 6.12209 10.7479 6.43451 10.4355L8.86908 8.00092L6.43451 5.56635C6.12209 5.25393 6.12209 4.74791 6.43451 4.43549Z" fill="white" fillOpacity="0.82"/>
                </svg>
              </button>
            )}
          </div>
        </>
      );
    }

    // Default data management workspace content
    return (
      <>
        {/* Home */}
        <NavItem
          icon={
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9.09831 2.49288C8.49887 1.94053 7.50135 1.94053 6.90191 2.49288L1.91323 7.27929C1.42184 7.75075 1.14404 8.40226 1.14404 9.08325V13.3281C1.14404 14.4327 2.03947 15.3281 3.14404 15.3281H12.8562C13.9607 15.3281 14.8562 14.4327 14.8562 13.3281V9.08325C14.8562 8.40226 14.5784 7.75075 14.087 7.27929L9.09831 2.49288Z" fill="currentColor"/>
              <path opacity="0.8" d="M9.17449 1.13823C8.53332 0.509587 7.46636 0.509588 6.82519 1.13823L1.06674 6.78417C0.810746 7.03516 0.666504 7.37859 0.666504 7.7371C0.666504 8.68039 1.80026 9.16021 2.47741 8.5035L7.99984 3.14777L13.5223 8.5035C14.1994 9.16021 15.3332 8.68039 15.3332 7.7371C15.3332 7.37859 15.1889 7.03516 14.9329 6.78417L9.17449 1.13823Z" fill="currentColor"/>
              <path opacity="0.8" d="M5.71484 11.5823C5.71484 10.4777 6.61027 9.58228 7.71484 9.58228H8.28555C9.39012 9.58228 10.2856 10.4777 10.2856 11.5823V15.3281H5.71484V11.5823Z" fill="currentColor"/>
            </svg>
          }
          label="Home"
          isCollapsed={isCollapsed}
          accentColor={currentWorkspaceConfig.color}
          isSelected={dataManagementPage === 'home'}
          onClick={() => {
            setDataManagementPage('home');
            navigate('/');
          }}
        />

        {/* Data explorer */}
        <div className={`flex items-center h-9 ${isCollapsed ? 'px-4 justify-center' : 'px-5'} hover:bg-white/6 rounded transition-colors opacity-50`}>
          <div className={`flex items-center ${isCollapsed ? '' : 'gap-3'} w-full`}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 7C12 9.76142 9.76142 12 7 12C4.23858 12 2 9.76142 2 7C2 4.23858 4.23858 2 7 2C9.76142 2 12 4.23858 12 7Z" fill="#6F6F73"/>
              <path opacity="0.8" fillRule="evenodd" clipRule="evenodd" d="M7.04332 13.4204C8.49768 13.4204 9.83834 12.9335 10.9112 12.1138L13.8817 15.0844C14.2138 15.4164 14.7521 15.4164 15.0841 15.0844C15.4162 14.7523 15.4162 14.214 15.0841 13.882L12.1136 10.9114C12.9332 9.83858 13.4201 8.49793 13.4201 7.04356C13.4201 3.52174 10.5651 0.666748 7.04332 0.666748C3.5215 0.666748 0.666504 3.52174 0.666504 7.04356C0.666504 10.5654 3.5215 13.4204 7.04332 13.4204ZM7.01746 11.3001C9.44751 11.3001 11.4175 9.33013 11.4175 6.90008C11.4175 4.47003 9.44751 2.50008 7.01746 2.50008C4.5874 2.50008 2.61746 4.47003 2.61746 6.90008C2.61746 9.33013 4.5874 11.3001 7.01746 11.3001Z" fill="#C6C6C6"/>
            </svg>
            {!isCollapsed && <span className="text-sm text-white/80 truncate">Data explorer</span>}
          </div>
        </div>

        {/* Data catalog */}
        <div className={`flex items-center h-9 ${isCollapsed ? 'px-4 justify-center' : 'px-5'} hover:bg-white/6 rounded transition-colors opacity-50`}>
          <div className={`flex items-center ${isCollapsed ? '' : 'gap-3'} w-full`}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path opacity="0.8" fillRule="evenodd" clipRule="evenodd" d="M10.9824 2.66675C11.2855 2.66675 11.5695 2.9126 11.7433 3.32531L13.4927 12.8943C13.616 13.187 13.808 13.3334 14.0001 13.3334H2.91616C2.72413 13.3334 2.53214 13.187 2.40888 12.8943L0.723291 3.4768C0.666729 3.00008 0.726405 2.66675 0.976906 2.66675H10.9824Z" fill="#C6C6C6"/>
              <path opacity="0.8" fillRule="evenodd" clipRule="evenodd" d="M15.028 5.33325C15.2746 5.33325 15.4192 5.7655 15.2777 6.08005L14.1301 12.9285C14.0088 13.1983 13.8198 13.3333 13.6307 13.3333H4C4.18901 13.3333 4.37808 13.1983 4.49944 12.9285L5.70978 5.94033C5.88094 5.55989 6.16056 5.33325 6.45891 5.33325H15.028Z" fill="#6F6F73"/>
            </svg>
            {!isCollapsed && <span className="text-sm text-white/80 truncate">Data catalog</span>}
          </div>
        </div>

        {/* Data models */}
        <div className={`flex items-center h-9 ${isCollapsed ? 'px-4 justify-center' : 'px-5'} hover:bg-white/6 rounded transition-colors opacity-50`}>
          <div className={`flex items-center ${isCollapsed ? '' : 'gap-3'} w-full`}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <ellipse cx="7.66683" cy="5.00008" rx="4.33333" ry="4.33333" fill="#6F6F73"/>
              <ellipse opacity="0.8" cx="10.9998" cy="8.33333" rx="4.33333" ry="4.33333" fill="#C6C6C6"/>
              <ellipse cx="7.66683" cy="11.0001" rx="4.33333" ry="4.33333" fill="#6F6F73"/>
              <ellipse opacity="0.8" cx="4.99984" cy="8.33333" rx="4.33333" ry="4.33333" fill="#C6C6C6"/>
            </svg>
            {!isCollapsed && <span className="text-sm text-white/80 truncate">Data models</span>}
          </div>
        </div>

        {/* Review & approvals */}
        <NavItem
          icon={
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M4 2C3.44772 2 3 2.44772 3 3V13C3 13.5523 3.44772 14 4 14H12C12.5523 14 13 13.5523 13 13V5.41421C13 5.149 12.8946 4.89464 12.7071 4.70711L10.2929 2.29289C10.1054 2.10536 9.851 2 9.58579 2H4Z" fill="currentColor"/>
              <path d="M6.5 6.5L7.5 7.5L9.5 5.5" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M6.5 9.5L7.5 10.5L9.5 8.5" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          }
          label="Review & approvals"
          isCollapsed={isCollapsed}
          accentColor={currentWorkspaceConfig.color}
          isSelected={dataManagementPage === 'review-approvals'}
          onClick={() => {
            setDataManagementPage('review-approvals');
            navigate('/');
          }}
        />

        {/* Integrate Section */}
        <div className="py-2 mt-4">
          {isCollapsed ? (
            <div className="flex items-center h-7 px-4 justify-center">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M14.6668 7.99992C14.6668 11.6818 11.6821 14.6666 8.00016 14.6666C4.31826 14.6666 1.3335 11.6818 1.3335 7.99992C1.3335 4.31802 4.31826 1.33325 8.00016 1.33325C11.6821 1.33325 14.6668 4.31802 14.6668 7.99992Z" fill="#6F6F73"/>
              </svg>
            </div>
          ) : (
            <button
              onClick={() => toggleSection('integrate')}
              className="flex items-center justify-between w-full h-7 px-4 hover:bg-white/6 rounded transition-colors"
            >
              <span className="text-sm text-white/80 truncate">Integrate</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${expandedSections.integrate ? '' : '-rotate-90'}`} />
            </button>
          )}

          {!isCollapsed && expandedSections.integrate && (
            <div className="space-y-1">
              {/* Coding conventions */}
              <div className="flex items-center h-9 px-5 hover:bg-white/6 rounded transition-colors opacity-50">
                <div className="flex items-center gap-3 w-full">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M2.6665 5.33341C2.6665 3.86066 3.86041 2.66675 5.33317 2.66675H10.6665C12.1393 2.66675 13.3332 3.86066 13.3332 5.33341V10.6667C13.3332 12.1395 12.1393 13.3334 10.6665 13.3334H5.33317C3.86041 13.3334 2.6665 12.1395 2.6665 10.6667V5.33341Z" fill="#6F6F73"/>
                    <path opacity="0.8" fillRule="evenodd" clipRule="evenodd" d="M9.88204 1.13666C10.3588 0.703239 11.0967 0.738375 11.5301 1.21514L14.8634 4.88181C15.268 5.3268 15.268 6.00639 14.8634 6.45138L11.5301 10.118C11.0967 10.5948 10.3588 10.6299 9.88204 10.1965C9.40528 9.7631 9.37014 9.02524 9.80357 8.54848L12.4235 5.66659L9.80357 2.78471C9.37014 2.30794 9.40528 1.57009 9.88204 1.13666ZM6.15845 6.5083C6.61407 6.96391 6.61407 7.70261 6.15845 8.15822L3.65008 10.6666L6.15845 13.175C6.61407 13.6306 6.61407 14.3693 6.15845 14.8249C5.70284 15.2805 4.96415 15.2805 4.50854 14.8249L1.1752 11.4916C0.719593 11.0359 0.719593 10.2972 1.1752 9.84164L4.50854 6.5083C4.96415 6.05269 5.70284 6.05269 6.15845 6.5083Z" fill="#C6C6C6"/>
                  </svg>
                  <span className="text-sm text-white/80 truncate">Coding conventions</span>
                  <span className="ml-auto px-1.5 py-1 text-xs bg-[#24252D] text-[#BBEBEB] rounded-full font-semibold">BETA</span>
                </div>
              </div>

              {/* Data workflows */}
              <div className="relative">
                <NavItem
                  icon={
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M13.0213 12.2832C12.6721 12.9301 11.9963 13.3333 11.2613 13.3333L6.34499 13.3333C4.75955 13.3333 3.80444 11.5766 4.66636 10.246L5.41691 9.08721C5.84541 8.42568 5.84541 7.57416 5.41691 6.91263L4.66636 5.75388C3.80444 4.42321 4.75955 2.66659 6.34499 2.66659L11.2613 2.66659C11.9963 2.66659 12.6721 3.06978 13.0213 3.7166L14.8205 7.04993C15.1406 7.64283 15.1406 8.35701 14.8205 8.94991L13.0213 12.2832Z" fill="currentColor"/>
                      <path opacity="0.8" d="M9.16306 12.2438C8.82112 12.9125 8.1334 13.3333 7.38237 13.3333L2.90704 13.3333C1.34354 13.3333 0.384656 11.6198 1.20239 10.2872L1.96408 9.04595C2.35789 8.40419 2.35789 7.59564 1.96408 6.95389L1.2024 5.71262C0.384658 4.38001 1.34354 2.66659 2.90704 2.66659L7.38237 2.66659C8.1334 2.66659 8.82112 3.08734 9.16306 3.75601L10.8676 7.08934C11.16 7.66118 11.16 8.33866 10.8676 8.9105L9.16306 12.2438Z" fill="currentColor"/>
                    </svg>
                  }
                  label="Data workflows"
                  isCollapsed={isCollapsed}
                  accentColor={currentWorkspaceConfig.color}
                  isSelected={dataManagementPage === 'data-workflows'}
                  onClick={() => {
                    setDataManagementPage('data-workflows');
                    navigate('/');
                  }}
                />
                {!isCollapsed && (
                  <span className="absolute right-2 top-1/2 transform -translate-y-1/2 px-1.5 py-1 text-xs bg-[#24252D] text-[#BBEBEB] rounded-full font-semibold">BETA</span>
                )}
              </div>

              {/* Extractors & connectors */}
              <div className="flex items-center h-9 px-5 hover:bg-white/6 rounded transition-colors opacity-50">
                <div className="flex items-center gap-3 w-full">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M14.6668 7.99992C14.6668 11.6818 11.6821 14.6666 8.00016 14.6666C4.31826 14.6666 1.3335 11.6818 1.3335 7.99992C1.3335 4.31802 4.31826 1.33325 8.00016 1.33325C11.6821 1.33325 14.6668 4.31802 14.6668 7.99992Z" fill="#6F6F73"/>
                  </svg>
                  <span className="text-sm text-white/80 truncate">Extractors & connectors</span>
                </div>
              </div>

              {/* Integrations */}
              <div className="flex items-center h-9 px-5 hover:bg-white/6 rounded transition-colors opacity-50">
                <div className="flex items-center gap-3 w-full">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M4.77023 6.83834C4.70904 7.05319 4.51275 7.20138 4.28936 7.20138H1.8335C1.55735 7.20138 1.3335 7.42523 1.3335 7.70138V11.3332C1.3335 12.806 2.5274 13.9999 4.00016 13.9999H12.0002C13.4729 13.9999 14.6668 12.806 14.6668 11.3332V7.7345C14.6668 7.45836 14.443 7.2345 14.1668 7.2345H11.3335L10.8577 6.32631C10.6434 5.91729 10.0366 5.99249 9.92866 6.44144L9.14893 9.68411C9.03161 10.172 8.349 10.2023 8.18891 9.72673L6.4052 4.42763C6.24855 3.96224 5.58497 3.97791 5.45045 4.45018L4.77023 6.83834Z" fill="#6F6F73"/>
                  </svg>
                  <span className="text-sm text-white/80 truncate">Integrations</span>
                  <span className="ml-auto px-1.5 py-1 text-xs bg-[#24252D] text-[#BBEBEB] rounded-full font-semibold">BETA</span>
                </div>
              </div>

              {/* Staging */}
              <div className="flex items-center h-9 px-5 hover:bg-white/6 rounded transition-colors opacity-50">
                <div className="flex items-center gap-3 w-full">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M2 4.66667C2 3.19391 3.19391 2 4.66667 2H11.3333C12.8061 2 14 3.19391 14 4.66667V11.3333C14 12.8061 12.8061 14 11.3333 14H4.66667C3.19391 14 2 12.8061 2 11.3333V4.66667Z" fill="#6F6F73"/>
                  </svg>
                  <span className="text-sm text-white/80 truncate">Staging</span>
                </div>
              </div>

              {/* Transformations */}
              <div className="flex items-center h-9 px-5 hover:bg-white/6 rounded transition-colors opacity-50">
                <div className="flex items-center gap-3 w-full">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M0.666504 5.33341C0.666504 3.86066 1.86041 2.66675 3.33317 2.66675H8.6665C10.1393 2.66675 11.3332 3.86066 11.3332 5.33341V10.6667C11.3332 12.1395 10.1393 13.3334 8.6665 13.3334H3.33317C1.86041 13.3334 0.666504 12.1395 0.666504 10.6667V5.33341Z" fill="#6F6F73"/>
                    <path opacity="0.8" d="M5.51845 9.99649C3.69241 8.97988 3.69242 6.35326 5.51846 5.33665L11.3696 2.07911C13.1471 1.08955 15.3334 2.37469 15.3334 4.40904V10.9241C15.3334 12.9585 13.1471 14.2436 11.3696 13.254L5.51845 9.99649Z" fill="#C6C6C6"/>
                  </svg>
                  <span className="text-sm text-white/80 truncate">Transformations</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Contextualize Section */}
        <div className="py-2">
          {isCollapsed ? (
            <div className="flex items-center h-7 px-4 justify-center">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M4.6665 6C4.6665 4.89543 5.56193 4 6.6665 4H13.3332C14.4377 4 15.3332 4.89543 15.3332 6V10C15.3332 11.1046 14.4377 12 13.3332 12H6.6665C5.56193 12 4.6665 11.1046 4.6665 10V6Z" fill="#6F6F73"/>
                <path opacity="0.8" d="M0.666504 10.6666C0.666504 9.93021 1.26346 9.33325 1.99984 9.33325H9.99984C10.7362 9.33325 11.3332 9.93021 11.3332 10.6666V13.3333C11.3332 14.0696 10.7362 14.6666 9.99984 14.6666H1.99984C1.26346 14.6666 0.666504 14.0696 0.666504 13.3333V10.6666Z" fill="#C6C6C6"/>
              </svg>
            </div>
          ) : (
            <button
              onClick={() => toggleSection('contextualize')}
              className="flex items-center justify-between w-full h-7 px-4 hover:bg-white/6 rounded transition-colors"
            >
              <span className="text-sm text-white/80 truncate">Contextualize</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${expandedSections.contextualize ? '' : '-rotate-90'}`} />
            </button>
          )}

          {!isCollapsed && expandedSections.contextualize && (
            <div className="space-y-1">
              {/* Diagram parsing */}
              <div className="flex items-center h-9 px-5 hover:bg-white/6 rounded transition-colors opacity-50">
                <div className="flex items-center gap-3 w-full">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M4.6665 6C4.6665 4.89543 5.56193 4 6.6665 4H13.3332C14.4377 4 15.3332 4.89543 15.3332 6V10C15.3332 11.1046 14.4377 12 13.3332 12H6.6665C5.56193 12 4.6665 11.1046 4.6665 10V6Z" fill="#6F6F73"/>
                    <path opacity="0.8" d="M0.666504 10.6666C0.666504 9.93021 1.26346 9.33325 1.99984 9.33325H9.99984C10.7362 9.33325 11.3332 9.93021 11.3332 10.6666V13.3333C11.3332 14.0696 10.7362 14.6666 9.99984 14.6666H1.99984C1.26346 14.6666 0.666504 14.0696 0.666504 13.3333V10.6666Z" fill="#C6C6C6"/>
                  </svg>
                  <span className="text-sm text-white/80 truncate">Diagram parsing</span>
                  <span className="ml-auto px-1.5 py-1 text-xs bg-[#24252D] text-[#BBEBEB] rounded-full font-semibold">BETA</span>
                </div>
              </div>

              {/* Document parsing */}
              <div className="flex items-center h-9 px-5 hover:bg-white/6 rounded transition-colors opacity-50">
                <div className="flex items-center gap-3 w-full">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path fillRule="evenodd" clipRule="evenodd" d="M3.62407 0.666748C2.35902 0.666748 1.3335 1.67166 1.3335 2.91127V13.0889C1.3335 14.3285 2.35902 15.3334 3.62407 15.3334H11.0429C12.308 15.3334 13.3335 14.3285 13.3335 13.0889V5.09219C13.3335 4.88252 13.2485 4.68143 13.0972 4.53317L9.38776 0.898304C9.23646 0.750041 9.03124 0.666748 8.81727 0.666748H3.62407Z" fill="#6F6F73"/>
                  </svg>
                  <span className="text-sm text-white/80 truncate">Document parsing</span>
                  <span className="ml-auto px-1.5 py-1 text-xs bg-[#24252D] text-[#BBEBEB] rounded-full font-semibold">BETA</span>
                </div>
              </div>

              {/* Entity matching */}
              <div className="flex items-center h-9 px-5 hover:bg-white/6 rounded transition-colors opacity-50">
                <div className="flex items-center gap-3 w-full">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M0.666504 7.99992C0.666504 6.52716 1.86041 5.33325 3.33317 5.33325H7.99984C9.4726 5.33325 10.6665 6.52716 10.6665 7.99992V12.6666C10.6665 14.1393 9.4726 15.3333 7.99984 15.3333H3.33317C1.86041 15.3333 0.666504 14.1393 0.666504 12.6666V7.99992Z" fill="#6F6F73"/>
                  </svg>
                  <span className="text-sm text-white/80 truncate">Entity matching</span>
                </div>
              </div>

              {/* Images and videos */}
              <div className="flex items-center h-9 px-5 hover:bg-white/6 rounded transition-colors opacity-50">
                <div className="flex items-center gap-3 w-full">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 7C12 9.76142 9.76142 12 7 12C4.23858 12 2 9.76142 2 7C2 4.23858 4.23858 2 7 2C9.76142 2 12 4.23858 12 7Z" fill="#6F6F73"/>
                  </svg>
                  <span className="text-sm text-white/80 truncate">Images and videos</span>
                </div>
              </div>

              {/* Model data with templates */}
              <div className="flex items-center h-9 px-5 hover:bg-white/6 rounded transition-colors opacity-50">
                <div className="flex items-center gap-3 w-full">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M0.666504 3.33341C0.666504 1.86066 1.86041 0.666748 3.33317 0.666748H8.6665C10.1393 0.666748 11.3332 1.86066 11.3332 3.33341V8.66675C11.3332 10.1395 10.1393 11.3334 8.6665 11.3334H3.33317C1.86041 11.3334 0.666504 10.1395 0.666504 8.66675V3.33341Z" fill="#6F6F73"/>
                  </svg>
                  <span className="text-sm text-white/80 flex-1 truncate">Model data with templates</span>
                  <span className="px-1.5 py-1 text-xs bg-[#24252D] text-[#BBEBEB] rounded-full font-semibold">BETA</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Build solutions Section */}
        <div className="py-2">
          {isCollapsed ? (
            <div className="flex items-center h-7 px-4 justify-center">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path fillRule="evenodd" clipRule="evenodd" d="M5.56016 7.7648L7.75152 5.57333C8.98467 4.34029 10.9839 4.34029 12.2168 5.57333L14.4082 7.7648C14.4879 7.84433 14.5619 7.92732 14.6312 8.01282C15.636 6.77275 15.5621 4.94905 14.4084 3.79539L12.217 1.60404C10.9839 0.37092 8.98467 0.37092 7.75163 1.60404L5.56036 3.79539C4.40673 4.94901 4.33282 6.77267 5.33751 8.01274C5.40672 7.92732 5.48047 7.84433 5.56016 7.7648Z" fill="#6F6F73"/>
              </svg>
            </div>
          ) : (
            <button
              onClick={() => toggleSection('buildSolutions')}
              className="flex items-center justify-between w-full h-7 px-4 hover:bg-white/6 rounded transition-colors"
            >
              <span className="text-sm text-white/80 truncate">Build solutions</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${expandedSections.buildSolutions ? '' : '-rotate-90'}`} />
            </button>
          )}

          {!isCollapsed && expandedSections.buildSolutions && (
            <div className="space-y-1">
              {/* Functions */}
              <div className="flex items-center h-9 px-5 hover:bg-white/6 rounded transition-colors opacity-50">
                <div className="flex items-center gap-3 w-full">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path fillRule="evenodd" clipRule="evenodd" d="M5.56016 7.7648L7.75152 5.57333C8.98467 4.34029 10.9839 4.34029 12.2168 5.57333L14.4082 7.7648C14.4879 7.84433 14.5619 7.92732 14.6312 8.01282C15.636 6.77275 15.5621 4.94905 14.4084 3.79539L12.217 1.60404C10.9839 0.37092 8.98467 0.37092 7.75163 1.60404L5.56036 3.79539C4.40673 4.94901 4.33282 6.77267 5.33751 8.01274C5.40672 7.92732 5.48047 7.84433 5.56016 7.7648Z" fill="#6F6F73"/>
                  </svg>
                  <span className="text-sm text-white/80 truncate">Functions</span>
                </div>
              </div>

              {/* Jupyter Notebook */}
              <div className="flex items-center h-9 px-5 hover:bg-white/6 rounded transition-colors opacity-50">
                <div className="flex items-center gap-3 w-full">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M7.5835 1.33325C5.16705 1.33325 4.66683 2.6297 4.66683 3.38051V4.79646H7.44461V5.08506H3.30398C2.3871 5.08506 1.3335 5.83587 1.3335 7.97106C1.3335 10.1063 2.3871 10.8571 3.30398 10.8571H4.94461V9.12546C4.94461 8.49076 5.44482 7.97106 6.05572 7.97106H9.38905C9.86106 7.97106 10.2224 7.59565 10.2224 7.10526V3.38051C10.2224 2.37041 9.3055 1.33325 7.5835 1.33325ZM6.3335 2.77625C6.63949 2.77625 6.88905 3.03554 6.88905 3.35345C6.88905 3.67137 6.63949 3.93065 6.3335 3.93065C6.02751 3.93065 5.77794 3.67137 5.77794 3.35345C5.77794 3.03554 6.02751 2.77625 6.3335 2.77625Z" fill="#6F6F73"/>
                  </svg>
                  <span className="text-sm text-white/80 truncate">Jupyter Notebook</span>
                  <span className="ml-auto px-1.5 py-1 text-xs bg-[#24252D] text-[#BBEBEB] rounded-full font-semibold">BETA</span>
                </div>
              </div>

              {/* Simulators */}
              <div className="flex items-center h-9 px-5 hover:bg-white/6 rounded transition-colors opacity-50">
                <div className="flex items-center gap-3 w-full">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M6.66645 1.43637C7.49152 0.960013 8.50804 0.960013 9.33311 1.43637L13.0173 3.56343C13.8424 4.03979 14.3506 4.92013 14.3506 5.87283V10.127C14.3506 11.0797 13.8424 11.96 13.0173 12.4364L9.33311 14.5634C8.50804 15.0398 7.49152 15.0398 6.66645 14.5634L2.98226 12.4364C2.15719 11.96 1.64893 11.0797 1.64893 10.127V5.87283C1.64893 4.92013 2.15719 4.03979 2.98226 3.56343L6.66645 1.43637Z" fill="#6F6F73"/>
                  </svg>
                  <span className="text-sm text-white/80 truncate">Simulators</span>
                  <span className="ml-auto px-1.5 py-1 text-xs bg-[#24252D] text-[#BBEBEB] rounded-full font-semibold">BETA</span>
                </div>
              </div>

              {/* Streamlit apps */}
              <div className="flex items-center h-9 px-5 hover:bg-white/6 rounded transition-colors opacity-50">
                <div className="flex items-center gap-3 w-full">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M2.6665 3.95806C2.6665 3.29532 3.20376 2.75806 3.8665 2.75806H12.1332C12.7959 2.75806 13.3332 3.29531 13.3332 3.95806V12.2247C13.3332 12.8875 12.7959 13.4247 12.1332 13.4247H3.8665C3.20376 13.4247 2.6665 12.8875 2.6665 12.2247V3.95806Z" fill="#6F6F73"/>
                  </svg>
                  <span className="text-sm text-white/80 truncate">Streamlit apps</span>
                  <span className="ml-auto px-1.5 py-1 text-xs bg-[#24252D] text-[#BBEBEB] rounded-full font-semibold">BETA</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Configure Section */}
        <div className="py-2">
          {isCollapsed ? (
            <div className="flex items-center h-7 px-4 justify-center">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M8 1C8.55228 1 9 1.44772 9 2V3.10002C9.71 3.34002 10.37 3.71003 10.95 4.17997L11.775 3.35C12.1655 2.9595 12.7985 2.9595 13.189 3.35C13.5795 3.7405 13.5795 4.3735 13.189 4.764L12.364 5.58997C12.834 6.16997 13.204 6.82997 13.444 7.53997H14.5C15.0523 7.53997 15.5 7.98769 15.5 8.53997C15.5 9.09226 15.0523 9.53997 14.5 9.53997H13.4C13.16 10.25 12.79 10.91 12.32 11.49L13.145 12.315C13.5355 12.7055 13.5355 13.3385 13.145 13.729C12.7545 14.1195 12.1215 14.1195 11.731 13.729L10.906 12.904C10.326 13.374 9.666 13.744 8.956 13.984V15C8.956 15.5523 8.50828 16 7.956 16C7.40372 16 6.956 15.5523 6.956 15V13.9C6.246 13.66 5.586 13.29 5.006 12.82L4.181 13.645C3.7905 14.0355 3.1575 14.0355 2.767 13.645C2.3765 13.2545 2.3765 12.6215 2.767 12.231L3.592 11.406C3.122 10.826 2.752 10.166 2.512 9.456H1.5C0.947715 9.456 0.5 9.00828 0.5 8.456C0.5 7.90372 0.947715 7.456 1.5 7.456H2.6C2.84 6.746 3.21 6.086 3.68 5.506L2.855 4.681C2.4645 4.2905 2.4645 3.6575 2.855 3.267C3.2455 2.8765 3.8785 2.8765 4.269 3.267L5.094 4.092C5.674 3.622 6.334 3.252 7.044 3.012V2C7.044 1.44772 7.49172 1 8.044 1H8Z" fill="#6F6F73"/>
              </svg>
            </div>
          ) : (
            <button
              onClick={() => toggleSection('configure')}
              className="flex items-center justify-between w-full h-7 px-4 hover:bg-white/6 rounded transition-colors"
            >
              <span className="text-sm text-white/80 truncate">Configure</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${expandedSections.configure ? '' : '-rotate-90'}`} />
            </button>
          )}
        </div>
      </>
    );
  };

  // Update CSS variable when collapse state changes
  useEffect(() => {
    document.documentElement.style.setProperty('--sidebar-width', isCollapsed ? '4rem' : '15rem');
  }, [isCollapsed]);

  return (
    <div className={`${isCollapsed ? 'w-16' : 'w-60'} h-screen bg-[#18191F] text-white flex flex-col transition-all duration-300 fixed top-0 left-0 z-40`}>
      {/* Header */}
      <div className="flex flex-col gap-6 p-2 pt-1.5">
        {/* Workspace Switcher & Collapse Button */}
        {isCollapsed ? (
          <div className="flex flex-col gap-2">
            {/* Collapse button at top when collapsed */}
            <div className="p-1">
              <button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="w-full h-7 flex items-center justify-center rounded-md hover:bg-white/10 transition-colors"
              >
                <ChevronLeft className="w-4 h-4 text-white/80 rotate-180" />
              </button>
            </div>
            {/* Workspace Switcher */}
            <div className="relative" ref={workspaceSwitcherRef}>
              <div className="flex items-center gap-1.5 p-1">
                <button
                  ref={switcherBtnRef}
                  onClick={() => {
                    console.log('Workspace switcher button clicked');
                    setShowWorkspaceSwitcher(prev => { const next = !prev; if (!prev) computeMenuPos(); return next; });
                  }}
                  className="flex items-center gap-1.5 flex-1 p-1 rounded-md hover:bg-white/10 transition-colors"
                >
                  <div className="w-7 h-7 rounded flex items-center justify-center p-1" style={{ backgroundColor: currentWorkspaceConfig.color }}>
                    {currentWorkspaceConfig.logo}
                  </div>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="relative" ref={workspaceSwitcherRef}>
            <div className="flex items-center gap-1.5 p-1">
              <button
                ref={switcherBtnRef}
                onClick={() => {
                  console.log('Workspace switcher button clicked (collapsed)');
                  setShowWorkspaceSwitcher(prev => { const next = !prev; if (!prev) computeMenuPos(); return next; });
                }}
                className="flex items-center gap-1.5 flex-1 p-1 rounded-md hover:bg-white/10 transition-colors"
              >
                <div className="w-7 h-7 rounded flex items-center justify-center p-1" style={{ backgroundColor: currentWorkspaceConfig.color }}>
                  {currentWorkspaceConfig.logo}
                </div>
                <span className="text-sm font-medium text-white/80">{currentWorkspaceConfig.name}</span>
              </button>
              <button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-white/10 transition-colors"
              >
                <ChevronLeft className="w-4 h-4 text-white/80" />
              </button>
            </div>
          </div>
        )}

        {/* Workspace Switcher Dropdown */}
        {showWorkspaceSwitcher && (
            <div 
              className="fixed bg-[#2B2D35] rounded-lg shadow-lg border border-white/10 z-50 w-[420px]" 
              style={{ top: menuPos.top, left: menuPos.left }}
            >
              <div className="p-4">
                <h3 className="text-white/90 font-medium text-sm mb-3">Switch workspace</h3>
                <div className="space-y-1">
                  {workspaceList.map((workspace) => (
                    <button
                      key={workspace.id}
                      onMouseDown={() => {
                        console.log('MOUSE DOWN CLICK:', workspace.id);
                        setCurrentWorkspace(workspace.id);
                        setShowWorkspaceSwitcher(false);
                        navigate('/');
                      }}
                      onClick={() => {
                        console.log('SIMPLE CLICK:', workspace.id);
                        setCurrentWorkspace(workspace.id);
                        setShowWorkspaceSwitcher(false);
                        navigate('/');
                      }}
                      className={`w-full flex items-center gap-2 p-2 rounded-lg hover:bg-white/5 transition-colors ${
                        currentWorkspace === workspace.id ? 'bg-white/8' : ''
                      }`}
                    >
                      <div className="w-7 h-7 rounded flex items-center justify-center p-1" style={{ backgroundColor: workspace.color }}>
                        {workspace.logo}
                      </div>
                      <div className="flex-1 text-left">
                        <div className="text-white/90 font-medium text-sm">{workspace.name}</div>
                        <div className="text-white/60 text-xs whitespace-nowrap">{workspace.description}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

        {/* Project Selector */}
        {!isCollapsed && (
          <div className="px-2">
            <div className="flex items-center gap-3 px-3 py-2 rounded border border-white/8 bg-white/10">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path fillRule="evenodd" clipRule="evenodd" d="M2.51055 7.26866H4.70382C4.89165 5.59968 5.60711 4.0275 6.44974 2.68263C4.37274 3.28714 2.79992 5.07557 2.51055 7.26866ZM8 2.98294C7.11833 4.28418 6.38613 5.76079 6.17785 7.26866H9.82216C9.61388 5.76079 8.88167 4.28418 8 2.98294ZM9.82216 8.73134C9.61388 10.2392 8.88167 11.7158 8 13.0171C7.11833 11.7158 6.38613 10.2392 6.17785 8.73134H9.82216ZM4.70382 8.73134H2.51055C2.79992 10.9244 4.37273 12.7129 6.44974 13.3174C5.60711 11.9725 4.89165 10.4003 4.70382 8.73134ZM9.55026 13.3174C10.3929 11.9725 11.1084 10.4003 11.2962 8.73134H13.4894C13.2001 10.9244 11.6273 12.7129 9.55026 13.3174ZM13.4894 7.26866H11.2962C11.1084 5.59968 10.3929 4.0275 9.55026 2.68263C11.6273 3.28714 13.2001 5.07557 13.4894 7.26866ZM1 8C1 4.13401 4.13401 1 8 1C11.866 1 15 4.13401 15 8C15 11.866 11.866 15 8 15C4.13401 15 1 11.866 1 8Z" fill="white" fillOpacity="0.82"/>
              </svg>
              <span className="text-sm text-white/80 flex-1">acme-corp-prod</span>
            </div>
          </div>
        )}
      </div>

      {/* Navigation Content */}
      <div className="flex-1 overflow-x-hidden px-2" style={{ overscrollBehavior: 'contain' }}>
        {renderWorkspaceContent()}
      </div>

      {/* Footer */}
      <div className="pb-3 mt-auto pt-1 space-y-1">
        {/* Notifications */}
        <div className={`flex items-center h-9 ${isCollapsed ? 'px-4 justify-center' : 'px-5'} hover:bg-white/6 rounded transition-colors relative`}>
          <div className={`flex items-center ${isCollapsed ? '' : 'gap-3'} w-full`}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path fillRule="evenodd" clipRule="evenodd" d="M7.56989 2.90357C7.68398 2.78948 7.83871 2.72539 8.00005 2.72539C8.16139 2.72539 8.31612 2.78948 8.43021 2.90357C8.54429 3.01765 8.60838 3.17238 8.60838 3.33372C8.60838 3.61408 8.77002 3.8693 9.02347 3.98914C9.67013 4.29492 10.2214 4.77091 10.6182 5.36608C11.012 5.95674 11.2388 6.64269 11.2751 7.35145V9.33372C11.2751 9.36284 11.2768 9.39194 11.2803 9.42085C11.3307 9.83745 11.4579 10.2401 11.6544 10.6087H4.34569C4.54219 10.2401 4.66937 9.83745 4.7198 9.42085C4.7233 9.39194 4.72505 9.36284 4.72505 9.33372V7.35145C4.76125 6.64269 4.98815 5.95674 5.38192 5.36608C5.77596 4.77502 6.32236 4.30151 6.96324 3.99551C6.99778 3.98001 7.03088 3.96189 7.0623 3.94139C7.15166 3.88338 7.22478 3.80791 7.27925 3.72175C7.35421 3.60317 7.39384 3.46433 7.39181 3.3229C7.39461 3.16548 7.45836 3.0151 7.56989 2.90357ZM6.54459 1.87826C6.27079 2.15206 6.08209 2.49505 5.99552 2.86614C5.26659 3.28082 4.64271 3.86087 4.17545 4.56177C3.6327 5.37589 3.32172 6.32236 3.27585 7.29973C3.27532 7.31105 3.27505 7.32239 3.27505 7.33372V9.28653C3.23421 9.57386 3.12944 9.84856 2.96827 10.0903C2.79965 10.3433 2.57399 10.5531 2.30947 10.7029C2.02296 10.8651 1.88175 11.2 1.96564 11.5184C2.04954 11.8368 2.33745 12.0587 2.66672 12.0587H5.27559C5.29059 12.7603 5.57582 13.43 6.0731 13.9273C6.58414 14.4383 7.27725 14.7254 7.99997 14.7254C8.72268 14.7254 9.4158 14.4383 9.92684 13.9273C10.4241 13.43 10.7094 12.7603 10.7243 12.0587H13.3334C13.6626 12.0587 13.9506 11.8368 14.0345 11.5184C14.1183 11.2 13.9771 10.8651 13.6906 10.7029C13.4261 10.5531 13.2005 10.3433 13.0318 10.0903C12.8707 9.84856 12.7659 9.57386 12.725 9.28653V7.33372C12.725 7.32239 12.7248 7.31105 12.7243 7.29973C12.6784 6.32236 12.3674 5.37589 11.8247 4.56177C11.3574 3.86087 10.7335 3.28082 10.0046 2.86614C9.91801 2.49505 9.72931 2.15206 9.45551 1.87826C9.0695 1.49225 8.54595 1.27539 8.00005 1.27539C7.45415 1.27539 6.9306 1.49225 6.54459 1.87826ZM9.27364 12.0587H6.7263C6.74079 12.3757 6.87307 12.6767 7.09841 12.902C7.33752 13.1411 7.66182 13.2754 7.99997 13.2754C8.33812 13.2754 8.66242 13.1411 8.90153 12.902C9.12686 12.6767 9.25914 12.3757 9.27364 12.0587Z" fill="white" fillOpacity="0.82"/>
            </svg>
            {!isCollapsed && (
              <>
                <span className="text-sm text-white/80 flex-1 truncate">Notifications</span>
                <div className="px-2 py-0.5 text-xs bg-[#24252D] text-white/80 rounded-full font-medium">5</div>
              </>
            )}
          </div>
          {!isCollapsed && <div className="absolute top-1.5 right-8 w-3 h-3 bg-[#FA4D56] border-2 border-[#18191F] rounded-full"></div>}
        </div>

        {/* Help */}
        <div className={`flex items-center h-9 ${isCollapsed ? 'px-4 justify-center' : 'px-5'} hover:bg-white/6 rounded transition-colors`}>
          <div className={`flex items-center ${isCollapsed ? '' : 'gap-3'} w-full`}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path fillRule="evenodd" clipRule="evenodd" d="M8 2.46269C4.94183 2.46269 2.46269 4.94183 2.46269 8C2.46269 11.0582 4.94183 13.5373 8 13.5373C11.0582 13.5373 13.5373 11.0582 13.5373 8C13.5373 4.94183 11.0582 2.46269 8 2.46269ZM1 8C1 4.13401 4.13401 1 8 1C11.866 1 15 4.13401 15 8C15 11.866 11.866 15 8 15C4.13401 15 1 11.866 1 8ZM9.04477 11.1343C9.04477 11.7113 8.57701 12.1791 8 12.1791C7.42298 12.1791 6.95522 11.7113 6.95522 11.1343C6.95522 10.5573 7.42298 10.0895 8 10.0895C8.57701 10.0895 9.04477 10.5573 9.04477 11.1343ZM7.44778 5.62601C7.64998 5.51063 7.88984 5.46754 8.12399 5.50654C8.35801 5.54551 8.56655 5.66308 8.71455 5.83378C8.86216 6.00405 8.94063 6.21741 8.9403 6.43398C8.9403 6.62297 8.79009 6.85091 8.43604 7.08677C8.27815 7.19195 8.11579 7.27352 7.99044 7.32919C7.92865 7.35663 7.87803 7.37682 7.84433 7.38965C7.82753 7.39605 7.81508 7.40055 7.80774 7.40316L7.80076 7.40561C7.54534 7.49123 7.37314 7.7305 7.37314 7.99997V8.52236C7.37314 8.86857 7.65379 9.14923 8 9.14923C8.34621 9.14923 8.62687 8.86857 8.62687 8.52236V8.41599C8.77541 8.34446 8.95196 8.24953 9.13113 8.13018C9.56058 7.84409 10.1938 7.28919 10.194 6.43446C10.1947 5.91155 10.0047 5.40796 9.66182 5.0125C9.31923 4.61735 8.84676 4.35591 8.32995 4.26984C7.81329 4.18379 7.28097 4.2777 6.82641 4.53709C6.37148 4.79668 6.02158 5.20682 5.84346 5.69844C5.72553 6.02395 5.8938 6.38342 6.2193 6.50135C6.54481 6.61929 6.90428 6.45102 7.02221 6.12551C7.09689 5.9194 7.24595 5.74118 7.44778 5.62601Z" fill="white" fillOpacity="0.82"/>
            </svg>
            {!isCollapsed && <span className="text-sm text-white/80 truncate">Help</span>}
          </div>
        </div>

        {/* Account */}
        <div className={`flex items-center h-9 ${isCollapsed ? 'px-4 justify-center' : 'px-5'} hover:bg-white/6 rounded transition-colors`}>
          <div className={`flex items-center ${isCollapsed ? '' : 'gap-3'} w-full`}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path fillRule="evenodd" clipRule="evenodd" d="M6.05791 4.66706C6.05791 3.5947 6.92722 2.72539 7.99958 2.72539C9.07193 2.72539 9.94124 3.5947 9.94124 4.66706C9.94124 5.73941 9.07193 6.60872 7.99958 6.60872C6.92722 6.60872 6.05791 5.73941 6.05791 4.66706ZM7.99958 1.27539C6.12641 1.27539 4.60791 2.79389 4.60791 4.66706C4.60791 6.54022 6.12641 8.05872 7.99958 8.05872C9.87274 8.05872 11.3912 6.54022 11.3912 4.66706C11.3912 2.79389 9.87274 1.27539 7.99958 1.27539ZM5.2936 11.2941C5.65774 10.93 6.15161 10.7254 6.66657 10.7254H9.33324C9.8482 10.7254 10.3421 10.93 10.7062 11.2941C11.0703 11.6582 11.2749 12.1521 11.2749 12.6671V14.0004C11.2749 14.4008 11.5995 14.7254 11.9999 14.7254C12.4003 14.7254 12.7249 14.4008 12.7249 14.0004V12.6671C12.7249 11.7675 12.3676 10.9048 11.7315 10.2688C11.0954 9.63273 10.2328 9.27539 9.33324 9.27539H6.66657C5.76704 9.27539 4.90436 9.63273 4.2683 10.2688C3.63224 10.9048 3.2749 11.7675 3.2749 12.6671V14.0004C3.2749 14.4008 3.5995 14.7254 3.9999 14.7254C4.40031 14.7254 4.7249 14.4008 4.7249 14.0004V12.6671C4.7249 12.1521 4.92947 11.6582 5.2936 11.2941Z" fill="white" fillOpacity="0.82"/>
            </svg>
            {!isCollapsed && <span className="text-sm text-white/80 truncate">Girish Rishi</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
