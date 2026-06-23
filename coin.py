def calculate_profit(users: int, scenario: str) -> float:
    """
    Calculate the net profit for a platform based on user activity and scenario.
    
    Args:
        users (int): Number of users on the platform.
        scenario (str): Scenario type ('best' or 'worst') to determine parameters.
    
    Returns:
        float: Net profit in dollars.
    
    Raises:
        ValueError: If scenario is not 'best' or 'worst'.
    """
    # Constants
    COIN_VALUE = 0.50
    INITIAL_COINS_PER_USER = 0.5
    REFERRAL_BONUS_REFERRER = 0.3
    REFERRAL_BONUS_REFEREE = 0.2

    # Scenario setup
    if scenario == "best":
        active_freelancers = 0.7 * users
        avg_bids = 20
        project_rate = 0.25
        avg_project_value = 200
        cash_out_rate = 0.15
        coins_cashed = 2
    elif scenario == "worst":
        active_freelancers = 0.3 * users
        avg_bids = 5
        project_rate = 0.08
        avg_project_value = 80
        cash_out_rate = 0.6
        coins_cashed = 5
    else:
        raise ValueError("Scenario must be 'best' or 'worst'")

    # Coin Distribution & Initial Liability (Annualized)
    total_initial_coins = users * INITIAL_COINS_PER_USER
    referral_coins_issued = (users * 0.3 * REFERRAL_BONUS_REFERRER) + (users * 0.3 * REFERRAL_BONUS_REFEREE)
    total_initial_liability = (total_initial_coins + referral_coins_issued) * COIN_VALUE

    # Platform Activity & Income Streams (Annualized)
    total_monthly_bids = active_freelancers * avg_bids
    total_annual_bids = total_monthly_bids * 12
    bid_coin_income = total_annual_bids * 0.1  # 0.1 coins per bid
    successful_projects_monthly = total_monthly_bids * project_rate
    successful_projects_annual = successful_projects_monthly * 12
    commission_revenue = successful_projects_annual * avg_project_value * 0.12  # 12% commission

    # Coin Sinks
    burned_coins = bid_coin_income * 0.7  # 70% of bid coins burned

    # Cash-Outs (Annualized)
    cash_out_users_annual = users * cash_out_rate
    cash_out_coins_total = cash_out_users_annual * coins_cashed
    withdrawal_fees = cash_out_coins_total * COIN_VALUE * 0.15  # 15% fee
    cash_liability = cash_out_coins_total * COIN_VALUE * 0.85  # 85% outflow after fee

    # Net Profit Calculation
    operating_costs = 0.1 * commission_revenue  # 10% of commission revenue
    net_profit = commission_revenue + withdrawal_fees - cash_liability - operating_costs

    return net_profit