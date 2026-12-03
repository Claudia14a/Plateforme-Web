import { Component } from "react";

/**
 * Empêche qu'une erreur d'affichage ne vide TOUTE la page (écran blanc).
 * Seule la zone entourée affiche un message de secours.
 * `resetKey` : quand sa valeur change (ex. un filtre), la zone se réaffiche.
 */
export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("ErrorBoundary :", error, info);
  }

  componentDidUpdate(prevProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  retry = () => this.setState({ hasError: false });

  render() {
    if (this.state.hasError) {
      return this.props.fallback ? (
        this.props.fallback(this.retry)
      ) : (
        <p role="alert">Une erreur est survenue.</p>
      );
    }
    return this.props.children;
  }
}