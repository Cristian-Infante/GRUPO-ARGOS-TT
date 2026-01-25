using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using TaskManagement.Domain.Interfaces;
using DomainTaskStatus = TaskManagement.Domain.Enums.TaskStatus;

namespace TaskManagement.Infrastructure.BackgroundServices;

public class TaskAlertBackgroundService : BackgroundService
{
    private readonly ILogger<TaskAlertBackgroundService> _logger;
    private readonly IServiceProvider _serviceProvider;
    private readonly TimeSpan _interval = TimeSpan.FromMinutes(2);

    public TaskAlertBackgroundService(
        ILogger<TaskAlertBackgroundService> logger,
        IServiceProvider serviceProvider)
    {
        _logger = logger;
        _serviceProvider = serviceProvider;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("Task Alert Background Service started");

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await CheckOverdueTasksAsync(stoppingToken);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error occurred while checking overdue tasks");
            }

            await Task.Delay(_interval, stoppingToken);
        }

        _logger.LogInformation("Task Alert Background Service stopped");
    }

    private async Task CheckOverdueTasksAsync(CancellationToken cancellationToken)
    {
        using var scope = _serviceProvider.CreateScope();
        var unitOfWork = scope.ServiceProvider.GetRequiredService<IUnitOfWork>();

        var overdueTasks = await unitOfWork.Tasks.GetOverdueTasksAsync(cancellationToken);

        foreach (var task in overdueTasks)
        {
            _logger.LogInformation(
                "Tarea {TaskId} vencida. Enviando correo a soporte...",
                task.Id);
        }

        var overdueCount = overdueTasks.Count();
        if (overdueCount > 0)
        {
            _logger.LogInformation(
                "Total de tareas vencidas encontradas: {Count}",
                overdueCount);
        }
    }
}
